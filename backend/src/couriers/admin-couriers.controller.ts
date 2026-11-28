import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator.js';
import { PaginationMetaDto } from '../common/dto/pagination.dto.js';
import { CouriersService } from './couriers.service.js';
import { CourierResponseDto } from './dto/courier-response.dto.js';
import {
  CreateCourierDto,
  QueryCouriersDto,
  UpdateCourierDto,
  UpdateCourierStatusDto,
} from './dto/courier.dto.js';

@ApiTags('Admin Couriers')
@ApiBearerAuth()
@Controller('admin/couriers')
@Roles(Role.ADMIN)
export class AdminCouriersController {
  constructor(private readonly couriersService: CouriersService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar semua kurir (admin)' })
  @ApiOkResponse({ type: CourierResponseDto, isArray: true })
  findAll(
    @Query() query: QueryCouriersDto,
  ): Promise<{ data: CourierResponseDto[]; meta: PaginationMetaDto }> {
    return this.couriersService.findAll(query);
  }

  @Get('active')
  @ApiOperation({ summary: 'Daftar ringkas kurir aktif untuk dropdown (admin)' })
  @ApiOkResponse({ type: CourierResponseDto, isArray: true })
  findActiveList(): Promise<CourierResponseDto[]> {
    return this.couriersService.findActiveList();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail kurir (admin)' })
  @ApiOkResponse({ type: CourierResponseDto })
  findOne(@Param('id') id: string): Promise<CourierResponseDto> {
    return this.couriersService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tambah kurir baru (admin)' })
  @ApiCreatedResponse({ type: CourierResponseDto })
  create(@Body() dto: CreateCourierDto): Promise<CourierResponseDto> {
    return this.couriersService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Perbarui data kurir (admin)' })
  @ApiOkResponse({ type: CourierResponseDto })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCourierDto,
  ): Promise<CourierResponseDto> {
    return this.couriersService.update(id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Ubah status aktif kurir (admin)' })
  @ApiOkResponse({ type: CourierResponseDto })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateCourierStatusDto,
  ): Promise<CourierResponseDto> {
    return this.couriersService.updateStatus(id, dto.isActive);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Hapus / nonaktifkan kurir (admin)' })
  remove(@Param('id') id: string): Promise<{ success: boolean; message: string }> {
    return this.couriersService.remove(id);
  }
}
