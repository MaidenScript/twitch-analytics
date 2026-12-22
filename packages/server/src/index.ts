import express from 'express';
import multer from 'multer';
import { importCsv } from './csv/importCsv.js';
import { initSchema } from './db/metricsRepo.js';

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
