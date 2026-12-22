import express from 'express';
import { initSchema } from './db/metricsRepo.js';

const app = express();
const port = Number(process.env.PORT ?? 3001);

initSchema();

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(port, () => {
  console.log(`Server listening ton https//localhost:${port}`);
});
