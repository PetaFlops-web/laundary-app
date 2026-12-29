import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  BookingStatus,
  FulfillmentType,
  HandoverType,
  type Booking,
  type Courier,
  type Service,
  type User,
} from '@prisma/client';

export class BookingServiceSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  type!: string;

  @ApiProperty()
  unit!: string;

  @ApiProperty()
  price!: string;
}

export class BookingUserSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  phone!: string;
}

export class BookingCourierSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  phone!: string;

  @ApiProperty({ type: String, nullable: true })
  vehiclePlate!: string | null;
}

export class BookingResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ example: 'BKG-2F4UCF' })
  code!: string;

  @ApiProperty()
  userId!: string;

  @ApiProperty()
  serviceId!: string;

  @ApiProperty({ type: String, nullable: true, example: '3.00' })
  estimatedQuantity!: string | null;

  @ApiProperty({ enum: HandoverType, example: HandoverType.PICKUP })
  handoverType!: HandoverType;

  @ApiProperty({ enum: FulfillmentType, example: FulfillmentType.SELF_PICKUP })
  fulfillmentType!: FulfillmentType;

  @ApiProperty({ type: String, nullable: true })
  pickupAddress!: string | null;

  @ApiProperty({ type: String, nullable: true })
  deliveryAddress!: string | null;

  @ApiProperty({ type: String, nullable: true })
  notes!: string | null;

  @ApiProperty({ enum: BookingStatus, example: BookingStatus.PENDING })
  status!: BookingStatus;

  @ApiProperty({ type: String, nullable: true })
  rejectionReason!: string | null;

  @ApiProperty({ type: String, nullable: true })
  pickupCourierId!: string | null;

  @ApiProperty({ type: String, nullable: true })
  pickupCourierName!: string | null;

  @ApiProperty({ type: String, nullable: true })
  pickupCourierPhone!: string | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;

  @ApiPropertyOptional({ type: BookingServiceSummaryDto, nullable: true })
  service?: BookingServiceSummaryDto | null;

  @ApiPropertyOptional({ type: BookingUserSummaryDto, nullable: true })
  user?: BookingUserSummaryDto | null;

  @ApiPropertyOptional({ type: BookingCourierSummaryDto, nullable: true })
  pickupCourier?: BookingCourierSummaryDto | null;

  static from(
    booking: Booking & {
      service?: Service | null;
      user?: User | null;
      pickupCourier?: Courier | null;
    },
  ): BookingResponseDto {
    return {
      id: booking.id,
      code: booking.code,
      userId: booking.userId,
      serviceId: booking.serviceId,
      estimatedQuantity: booking.estimatedQuantity?.toString() ?? null,
      handoverType: booking.handoverType,
      fulfillmentType: booking.fulfillmentType,
      pickupAddress: booking.pickupAddress,
      deliveryAddress: booking.deliveryAddress,
      notes: booking.notes,
      status: booking.status,
      rejectionReason: booking.rejectionReason,
      pickupCourierId: booking.pickupCourierId ?? null,
      pickupCourierName: booking.pickupCourierName ?? null,
      pickupCourierPhone: booking.pickupCourierPhone ?? null,
      createdAt: booking.createdAt,
      updatedAt: booking.updatedAt,
      service: booking.service
        ? {
            id: booking.service.id,
            name: booking.service.name,
            type: booking.service.type,
            unit: booking.service.unit,
            price: booking.service.price.toString(),
          }
        : null,
      user: booking.user
        ? { id: booking.user.id, name: booking.user.name, phone: booking.user.phone }
        : null,
      pickupCourier: booking.pickupCourier
        ? {
            id: booking.pickupCourier.id,
            name: booking.pickupCourier.name,
            phone: booking.pickupCourier.phone,
            vehiclePlate: booking.pickupCourier.vehiclePlate ?? null,
          }
        : null,
    };
  }
}
