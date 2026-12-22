import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { DEFAULT_SETTINGS, SETTINGS_KEY } from '../settings/default-settings.js';
import { PrismaService } from './prisma.service.js';

/**
 * Bootstrap seed otomatis & idempoten saat backend menyala:
 * hanya menginisialisasi pengaturan usaha default jika tabel Setting masih kosong.
 * Akun admin dan katalog layanan ditambahkan secara manual di environment production.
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
      await this.ensureInitialSettings();
    } catch (error) {
      this.logger.warn(`Bootstrap seed dilewati: ${String(error)}`);
    }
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
