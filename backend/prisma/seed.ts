import 'dotenv/config';
import { existsSync } from 'node:fs';
import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient } from '@prisma/client';

async function loadDefaultSettings(): Promise<{ DEFAULT_SETTINGS: unknown; SETTINGS_KEY: string }> {
  const distUrl = new URL('../dist/settings/default-settings.js', import.meta.url);
  if (existsSync(distUrl)) {
    return (await import(distUrl.href)) as { DEFAULT_SETTINGS: unknown; SETTINGS_KEY: string };
  }
  const srcUrl = new URL('../src/settings/default-settings.js', import.meta.url);
  return (await import(srcUrl.href)) as { DEFAULT_SETTINGS: unknown; SETTINGS_KEY: string };
}

/**
 * Seed pengaturan usaha awal secara idempoten.
 * Admin dan daftar layanan tidak di-seed agar ditambahkan secara manual di production.
 */
async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL belum diatur');

  const { DEFAULT_SETTINGS, SETTINGS_KEY } = await loadDefaultSettings();

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

  const existingSettings = await prisma.setting.findUnique({
    where: { key: SETTINGS_KEY },
  });

  if (!existingSettings) {
    const value = DEFAULT_SETTINGS as unknown as Prisma.InputJsonValue;
    await prisma.setting.create({
      data: { key: SETTINGS_KEY, value },
    });
    console.log('Seed selesai: pengaturan awal dibuat');
  } else {
    console.log('Seed selesai: pengaturan sudah ada');
  }

  await prisma.$disconnect();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
