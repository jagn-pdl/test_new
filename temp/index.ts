// backend/src/index.ts
import 'dotenv/config';

// DB module runs synchronously on import: creates data dir + tables before listen()
import './db';

import express from 'express';
import cors from 'cors';
import conversationsRouter from './routes/conversations';
import chatRouter from './routes/chat';

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/conversations', conversationsRouter);
app.use('/api/chat', chatRouter);

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
