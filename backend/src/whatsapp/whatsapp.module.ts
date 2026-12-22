import { Global, Module } from '@nestjs/common';
import { SettingsModule } from '../settings/settings.module.js';
import { FonnteService } from './fonnte.service.js';

@Global()
@Module({
  imports: [SettingsModule],
  providers: [FonnteService],
  exports: [FonnteService],
})
export class WhatsappModule {}
