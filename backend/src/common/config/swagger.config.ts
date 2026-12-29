import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from '@nestjs/swagger';

/** Konfigurasi OpenAPI/Swagger untuk REST API Achilla Laundry. */
export function buildSwaggerConfig() {
  return new DocumentBuilder()
    .setTitle('Achilla Laundry API')
    .setDescription(
      'Dokumentasi REST API Achilla Laundry (Autentikasi, Layanan, Booking, Pesanan, Kurir, Pembayaran Midtrans, Chat, Pengingat, Pengaturan).',
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Masukkan JWT accessToken dari POST /api/v1/auth/login',
      },
      'bearer',
    )
    .build();
}

/** Membuat dokumen OpenAPI sekaligus mendaftarkan Swagger UI di `/api/docs`. */
export function setupSwagger(app: INestApplication): OpenAPIObject {
  const document = SwaggerModule.createDocument(app, buildSwaggerConfig());
  SwaggerModule.setup('api/docs', app, document, {
    customSiteTitle: 'Achilla Laundry — Swagger API Docs',
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'method',
    },
  });
  return document;
}
