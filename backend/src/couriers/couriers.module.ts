import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module.js';
import { AdminCouriersController } from './admin-couriers.controller.js';
import { CouriersService } from './couriers.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [AdminCouriersController],
  providers: [CouriersService],
  exports: [CouriersService],
})
export class CouriersModule {}
