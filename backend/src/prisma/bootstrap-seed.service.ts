import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Prisma, Role, ServiceType, ServiceUnit } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { DEFAULT_SETTINGS, SETTINGS_KEY } from '../settings/default-settings.js';
import { PrismaService } from './prisma.service.js';

/**
 * Bootstrap seed otomatis & idempoten saat backend menyala pada database kosong.
 * Tidak menimpa kata sandi admin, layanan, atau pengaturan yang sudah ada.
 */
@Injectable()
export class BootstrapSeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(BootstrapSeedService.name);

  constructor(private readonly prisma: PrismaService) {}

  async onApplicationBootstrap(): Promise<void> {
    if (process.env.VITEST || process.env.NODE_ENV === 'test') {
      return;
    }

    try {
      await this.ensureInitialAdmin();
      await this.ensureInitialServices();
      await this.ensureInitialSettings();
    } catch (error) {
      this.logger.warn(`Bootstrap seed dilewati: ${String(error)}`);
    }
  }

  private async ensureInitialAdmin(): Promise<void> {
    const existingAdminCount = await this.prisma.user.count({
      where: { role: Role.ADMIN },
    });
    if (existingAdminCount > 0) {
      return;
    }

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminEmail || !adminPassword || adminPassword === 'CHANGE_ME') {
      this.logger.warn(
        'Belum ada akun ADMIN dan ADMIN_EMAIL/ADMIN_PASSWORD belum diisi; lewati pembuatan admin otomatis.',
      );
      return;
    }

    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await this.prisma.user.upsert({
      where: { email: adminEmail },
      update: { role: Role.ADMIN },
      create: {
        name: process.env.ADMIN_NAME || 'Owner',
        email: adminEmail,
        phone: process.env.ADMIN_PHONE || '6288808338115',
        defaultAddress: process.env.ADMIN_ADDRESS || 'Alamat belum diatur',
        passwordHash,
        role: Role.ADMIN,
      },
    });
    this.logger.log(`Akun admin awal otomatis dibuat: ${adminEmail}`);
  }

  private async ensureInitialServices(): Promise<void> {
    const serviceCount = await this.prisma.service.count();
    if (serviceCount > 0) {
      return;
    }

    await this.prisma.service.createMany({
      data: [
        {
          id: '00000000-0000-0000-0000-000000000001',
          name: 'Cuci Reguler',
          description: 'Layanan cuci reguler ±3 hari (contoh).',
          type: ServiceType.REGULAR,
          price: 7000,
          unit: ServiceUnit.KG,
          estimatedHours: 72,
        },
        {
          id: '00000000-0000-0000-0000-000000000002',
          name: 'Cuci Ekspres',
          description: 'Layanan cuci ekspres ±24 jam (contoh).',
          type: ServiceType.EXPRESS,
          price: 12000,
          unit: ServiceUnit.KG,
          estimatedHours: 24,
        },
      ],
      skipDuplicates: true,
    });
    this.logger.log('Layanan awal otomatis dibuat (2 layanan contoh)');
  }

  private async ensureInitialSettings(): Promise<void> {
    const existing = await this.prisma.setting.findUnique({
      where: { key: SETTINGS_KEY },
    });
    if (existing) {
      return;
    }

    await this.prisma.setting.create({
      data: {
        key: SETTINGS_KEY,
        value: DEFAULT_SETTINGS as unknown as Prisma.InputJsonValue,
      },
    });
    this.logger.log('Pengaturan awal usaha otomatis dibuat');
  }
}
