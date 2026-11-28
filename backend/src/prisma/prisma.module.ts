import { Global, Module } from '@nestjs/common';
import { BootstrapSeedService } from './bootstrap-seed.service.js';
import { PrismaService } from './prisma.service.js';

@Global()
@Module({
  providers: [PrismaService, BootstrapSeedService],
  exports: [PrismaService],
})
export class PrismaModule {}
