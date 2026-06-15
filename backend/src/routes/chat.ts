// backend/src/routes/chat.ts
import { Router } from 'express';
import Groq from 'groq-sdk';
import db from '../db';
import type { Conversation, ModelId } from '../types';

const router = Router();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const VALID_MODELS: readonly ModelId[] = [
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'openai/gpt-oss-120b',
];

// POST /api/chat/stream
router.post('/stream', async (req, res) => {
  const { conversation_id, message, model } = req.body ?? {};

  // 1. Validate body — return error before any headers are sent
  if (
    typeof conversation_id !== 'number' ||
    typeof message !== 'string' ||
    !message.trim() ||
    typeof model !== 'string' ||
    !(VALID_MODELS as string[]).includes(model)
  ) {
    return res
      .status(400)
      .json({ error: 'Invalid request body: conversation_id, message, and a valid model are required' });
  }

  const conversation = db
    .prepare('SELECT * FROM conversations WHERE id = ?')
    .get(conversation_id) as Conversation | undefined;

  if (!conversation) {
    return res.status(404).json({ error: 'Conversation not found' });
  }

  // Snapshot history before saving the new user message
  const history = db
    .prepare(
      'SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY created_at ASC'
    )
    .all(conversation_id) as { role: 'user' | 'assistant'; content: string }[];

  // 2. Persist user message; bump updated_at
  const userNow = new Date().toISOString();
  db.prepare(
    'INSERT INTO messages (conversation_id, role, content, created_at) VALUES (?, ?, ?, ?)'
  ).run(conversation_id, 'user', message, userNow);
  db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?').run(
    userNow,
    conversation_id
  );

  // 3. Send SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  // Abort controller created before the close listener so disconnect at any
  // point — including while awaiting the initial Groq response — is handled.
  let closed = false;
  const abortController = new AbortController();

  // 8. Client disconnect: abort Groq stream; suppress further writes
  res.on('close', () => {
    if (!res.writableEnded) {
      closed = true;
      abortController.abort();
    }
  });

  try {
    const groqMessages = [
      ...history,
      { role: 'user' as const, content: message },
    ];

    const stream = await groq.chat.completions.create(
      { model: model as ModelId, messages: groqMessages, stream: true },
      { signal: abortController.signal }
    );

    let fullContent = '';

    // 4. Emit each delta
    for await (const chunk of stream) {
      if (closed) break;
      const delta = chunk.choices[0]?.delta?.content ?? '';
      if (delta) {
        fullContent += delta;
        res.write(
          `data: ${JSON.stringify({ content: delta, done: false })}\n\n`
        );
      }
    }

    if (!closed) {
      // 5. Persist assistant message; bump updated_at; auto-title
      const assistantNow = new Date().toISOString();
      const assistantResult = db
        .prepare(
          'INSERT INTO messages (conversation_id, role, content, created_at) VALUES (?, ?, ?, ?)'
        )
        .run(conversation_id, 'assistant', fullContent, assistantNow);

      db.prepare('UPDATE conversations SET updated_at = ? WHERE id = ?').run(
        assistantNow,
        conversation_id
      );

      if (conversation.title === 'New Chat') {
        const autoTitle = message.trim().slice(0, 50);
        db.prepare('UPDATE conversations SET title = ? WHERE id = ?').run(
          autoTitle,
          conversation_id
        );
      }

      // 6. Final done event
      const message_id = Number(assistantResult.lastInsertRowid);
      res.write(`data: ${JSON.stringify({ done: true, message_id })}\n\n`);
      res.end();
    }
  } catch (err: unknown) {
    // 7. Groq error mid-stream (also catches AbortError on disconnect)
    if (!closed) {
      const errorMessage =
        err instanceof Error ? err.message : 'Stream error';
      res.write(
        `data: ${JSON.stringify({ error: errorMessage, done: true })}\n\n`
      );
      res.end();
    }
  }
});

export default router;
