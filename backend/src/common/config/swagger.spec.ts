vi.hoisted(() => {
  process.env.DATABASE_URL ??= 'postgresql://user:pass@localhost:5432/db';
  process.env.JWT_ACCESS_SECRET ??= 'test-access-secret';
  process.env.JWT_REFRESH_SECRET ??= 'test-refresh-secret';
});

import { Test } from '@nestjs/testing';
import { AppModule } from '../../app.module.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { setupSwagger } from './swagger.config.js';

describe('Swagger OpenAPI generation', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/db';
    process.env.JWT_ACCESS_SECRET = 'test-access-secret';
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it('menghasilkan dokumen OpenAPI lengkap untuk seluruh controller dan DTO', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: vi.fn(),
        $disconnect: vi.fn(),
      })
      .compile();

    const app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');

    const doc = setupSwagger(app);

    expect(doc.info.title).toBe('Achilla Laundry API');
    expect(doc.components?.securitySchemes).toHaveProperty('bearer');

    const paths = Object.keys(doc.paths);
    expect(paths).toContain('/api/v1/auth/login');
    expect(paths).toContain('/api/v1/users/me');
    expect(paths).toContain('/api/v1/admin/users');
    expect(paths).toContain('/api/v1/services');
    expect(paths).toContain('/api/v1/bookings');
    expect(paths).toContain('/api/v1/admin/orders');
    expect(paths).toContain('/api/v1/orders/me/{id}/payments');
    expect(paths).toContain('/api/v1/chat/me/messages');
    expect(paths).toContain('/api/v1/admin/dashboard');
    expect(paths).toContain('/api/v1/settings/public');
    expect(paths).toContain('/api/v1/health');

    expect(doc.components?.schemas).toHaveProperty('AuthResponseDto');
    expect(doc.components?.schemas).toHaveProperty('UserResponseDto');
    expect(doc.components?.schemas).toHaveProperty('OrderResponseDto');
    expect(doc.components?.schemas).toHaveProperty('BookingResponseDto');
    expect(doc.components?.schemas).toHaveProperty('PaymentResponseDto');
    expect(doc.components?.schemas).toHaveProperty('UpdateServiceDto');

    await app.close();
  });
});
