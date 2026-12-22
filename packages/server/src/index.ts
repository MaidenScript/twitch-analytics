import express from 'express';
import multer from 'multer';
import { importCsv } from './csv/importCsv.js';
import { getDailyMetrics, initSchema } from './db/metricsRepo.js';
import { read } from 'node:fs';
import { rollup } from './analytics/rollup.js';

const app = express();
const port = Number(process.env.PORT ?? 3001);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

initSchema();

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

function readDateParam(value: unknown, name: string): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  const isIsoShape = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
  if (!isIsoShape || !new Date(`${value}T00:00:00Z`).toISOString().startsWith(value)) {
    throw new Error(`"${name}" must be a real date written like 2026-12-20`);
  }

  return value;
}

app.get('/api/metrics', (req, res) => {
  let from: string | undefined;
  let to: string | undefined;

  try {
    from = readDateParam(req.query.from, 'from');
    to = readDateParam(req.query.to, 'to');
    if (from && to && from > to) {
      throw new Error('"from" must not be after "to"');
    }
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
    return;
  }

  const stored = getDailyMetrics(from, to);
  res.json({
    range: { from: stored[0]?.date ?? null, to: stored.at(-1)?.date ?? null },
    summary: rollup(stored),
    rows: stored,
  });
});

app.post('/api/import', upload.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file received. The form field must be named "file".' });
    return;
  }

  try {
    const result = importCsv(req.file.buffer.toString('utf8'), req.file.originalname);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

app.use(
  (error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (error instanceof multer.MulterError) {
      res.status(400).json({ error: error.message });
      return;
    }

    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  },
);

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
