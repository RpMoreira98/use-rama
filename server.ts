import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { apiErrorHandler, apiNotFoundHandler } from './src/server/middleware/errorHandler.ts';
import productRouter from './src/server/routes/product.routes.ts';

async function startServer(): Promise<void> {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  const allowedOrigin = process.env.CORS_ORIGIN?.trim();
  app.use(
    cors({
      origin: allowedOrigin ? allowedOrigin.split(',').map((o) => o.trim()) : true,
      methods: ['GET', 'OPTIONS'],
    })
  );

  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', store: 'USERAMA' });
  });

  app.use('/api', productRouter);
  app.use('/api', apiNotFoundHandler);
  app.use(apiErrorHandler);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build de produção não encontrado. Execute npm run build.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`USERAMA servidor rodando em http://0.0.0.0:${port}`);
  });
}

startServer().catch((error) => {
  console.error('Falha ao iniciar servidor USERAMA:', error);
  process.exit(1);
});
