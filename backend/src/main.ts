import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { setupSwagger } from './common/config/swagger.config.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Percayai reverse proxy Nginx agar ThrottlerGuard & IP tracking memakai X-Forwarded-For klien nyata
  app.set('trust proxy', 1);

  // Security headers (NFR-04); nonaktifkan CSP khusus /api/docs agar aset Swagger UI tidak terblokir
  const apiHelmet = helmet();
  const docsHelmet = helmet({ contentSecurityPolicy: false });
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api/docs')) {
      return docsHelmet(req, res, next);
    }
    return apiHelmet(req, res, next);
  });

  // CORS whitelist (NFR-04). `.env` memakai nama jamak `CORS_ORIGINS`.
  const corsRaw = process.env.CORS_ORIGINS ?? process.env.CORS_ORIGIN;
  const corsOrigin = corsRaw ? corsRaw.split(',').map((o) => o.trim()) : '*';
  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  });

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger UI di /api/docs (NFR-14) — aktif otomatis di non-produksi, atau saat SWAGGER_ENABLED=true
  if (process.env.SWAGGER_ENABLED === 'true' || process.env.NODE_ENV !== 'production') {
    setupSwagger(app);
  }

  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();
