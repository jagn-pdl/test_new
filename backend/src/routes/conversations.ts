// backend/src/routes/conversations.ts
import { Router } from 'express';
import db from '../db';
import type { Conversation, Message } from '../types';

const router = Router();

// GET /api/conversations
router.get('/', (_req, res) => {
  try {
    const rows = db
      .prepare('SELECT * FROM conversations ORDER BY updated_at DESC')
      .all() as Conversation[];
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
});

// POST /api/conversations
router.post('/', (req, res) => {
  try {
    const title: string =
      typeof req.body?.title === 'string' ? req.body.title : 'New Chat';
    const now = new Date().toISOString();
    const result = db
      .prepare(
        'INSERT INTO conversations (title, created_at, updated_at) VALUES (?, ?, ?)'
      )
      .run(title, now, now);
    const conversation = db
      .prepare('SELECT * FROM conversations WHERE id = ?')
      .get(result.lastInsertRowid) as Conversation;
    res.status(201).json(conversation);
  } catch {
    res.status(500).json({ error: 'Failed to create conversation' });
  }
});

// DELETE /api/conversations/:id
router.delete('/:id', (req, res) => {
  try {
    const result = db
      .prepare('DELETE FROM conversations WHERE id = ?')
      .run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete conversation' });
  }
});

// PATCH /api/conversations/:id
router.patch('/:id', (req, res) => {
  try {
    const { title } = req.body ?? {};
    if (typeof title !== 'string') {
      return res.status(400).json({ error: 'title must be a string' });
    }
    const now = new Date().toISOString();
    const result = db
      .prepare(
        'UPDATE conversations SET title = ?, updated_at = ? WHERE id = ?'
      )
      .run(title, now, req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    const conversation = db
      .prepare('SELECT * FROM conversations WHERE id = ?')
      .get(req.params.id) as Conversation;
    res.json(conversation);
  } catch {
    res.status(500).json({ error: 'Failed to update conversation' });
  }
});

// GET /api/conversations/:id/messages
router.get('/:id/messages', (req, res) => {
  try {
    const conversation = db
      .prepare('SELECT id FROM conversations WHERE id = ?')
      .get(req.params.id);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    const messages = db
      .prepare(
        'SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC'
      )
      .all(req.params.id) as Message[];
    res.json(messages);
  } catch {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

export default router;
