import express from 'express';
import { rateLimitMiddleware } from './rateLimitMiddleware';

const app = express();
const PORT = 3000;

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/data', rateLimitMiddleware, (req, res) => {
  res.json({ message: 'We completed our task! || Protected data delivered' });
});

app.listen(PORT, () => {
  console.log(`server is connected on ${PORT}`);
});
