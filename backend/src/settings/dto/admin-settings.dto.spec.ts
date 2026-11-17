import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { UpdateSettingsDto } from './admin-settings.dto.js';

const HOURS = { open: '08:00', close: '20:00', isOpen: true };

const FULL_WEEK = {
  mon: HOURS,
  tue: HOURS,
  wed: HOURS,
  thu: HOURS,
  fri: HOURS,
  sat: HOURS,
  sun: HOURS,
};

/** Meniru ValidationPipe global (`whitelist` + `forbidNonWhitelisted`). */
function validateSettings(payload: Record<string, unknown>) {
  const dto = plainToInstance(UpdateSettingsDto, payload);

  return validate(dto, { whitelist: true, forbidNonWhitelisted: true });
}

describe('UpdateSettingsDto (FR-15)', () => {
  it('menerima openingHours lengkap tujuh hari', async () => {
    const errors = await validateSettings({ openingHours: FULL_WEEK });

    expect(errors).toHaveLength(0);
  });

  it('menerima pembaruan sebagian hari', async () => {
    const errors = await validateSettings({ openingHours: { mon: HOURS } });

    expect(errors).toHaveLength(0);
  });

  it('menerima pembaruan tanpa openingHours', async () => {
    const errors = await validateSettings({ maxPendingBookings: 5 });

    expect(errors).toHaveLength(0);
  });

  it('menolak jam dengan format salah', async () => {
    const errors = await validateSettings({
      openingHours: { mon: { open: '8', close: '20:00', isOpen: true } },
    });

    expect(errors.length).toBeGreaterThan(0);
  });

  it('menolak isOpen yang bukan boolean', async () => {
    const errors = await validateSettings({
      openingHours: { mon: { open: '08:00', close: '20:00', isOpen: 'ya' } },
    });

    expect(errors.length).toBeGreaterThan(0);
  });
});
