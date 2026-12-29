import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  OrderStatus,
  type Delivery,
  type Order,
  type OrderStatusLog,
  type Payment,
  type Service,
  type User,
} from '@prisma/client';

type OrderWithRelations = Order & {
  service?: Service | null;
  user?: User | null;
  statusLogs?: OrderStatusLog[];
  payments?: Payment[];
  delivery?: Delivery | null;
};

export class OrderServiceSummaryDto {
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

export class OrderUserSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  phone!: string;
}

export class OrderStatusLogSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty()
  actor!: string;

  @ApiProperty({ type: String, nullable: true })
  changedByUserId!: string | null;

  @ApiProperty({ type: String, nullable: true })
  note!: string | null;

  @ApiProperty({ type: String, format: 'date-time' })
  changedAt!: Date;
}

export class OrderPaymentSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  provider!: string;

  @ApiProperty()
  providerOrderId!: string;

  @ApiProperty()
  grossAmount!: string;

  @ApiProperty({ type: String, nullable: true })
  method!: string | null;

  @ApiProperty()
  status!: string;

  @ApiProperty({ type: String, nullable: true })
  paymentUrl!: string | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  paidAt!: Date | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;
}

export class OrderDeliverySummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  address!: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  courierId?: string | null;

  @ApiProperty({ type: String, nullable: true })
  courierName!: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  courierPhone?: string | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  dispatchedAt!: Date | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  deliveredAt!: Date | null;

  @ApiProperty({ type: String, nullable: true })
  note!: string | null;
}

export class OrderResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ example: 'ORD-6X2QAR' })
  code!: string;

  @ApiProperty({ type: String, nullable: true })
  bookingId!: string | null;

  @ApiProperty({ type: String, nullable: true })
  userId!: string | null;

  @ApiProperty()
  serviceId!: string;

  @ApiProperty({ example: 'Budi Santoso' })
  customerName!: string;

  @ApiProperty({ example: '6281234567890' })
  customerPhone!: string;

  @ApiProperty({ type: String, nullable: true })
  deliveryAddress!: string | null;

  @ApiProperty({ enum: OrderStatus, example: OrderStatus.AWAITING_PAYMENT })
  status!: OrderStatus;

  @ApiProperty({ type: String, nullable: true, example: '1.000' })
  weightKg!: string | null;

  @ApiProperty({ type: String, nullable: true, example: '5000' })
  suggestedPrice!: string | null;

  @ApiProperty({ type: String, nullable: true, example: '5000' })
  totalPrice!: string | null;

  @ApiProperty({ type: String, nullable: true })
  priceNote!: string | null;

  @ApiProperty({ type: String, format: 'date-time' })
  pickedUpAt!: Date;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  weighedAt!: Date | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  pricedAt!: Date | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  paidAt!: Date | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  completedAt!: Date | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  deliveredAt!: Date | null;

  @ApiProperty({ type: String, nullable: true })
  notes!: string | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;

  @ApiPropertyOptional({ type: OrderServiceSummaryDto, nullable: true })
  service?: OrderServiceSummaryDto | null;

  @ApiPropertyOptional({ type: OrderUserSummaryDto, nullable: true })
  user?: OrderUserSummaryDto | null;

  @ApiPropertyOptional({ type: OrderStatusLogSummaryDto, isArray: true })
  statusLogs?: OrderStatusLogSummaryDto[];

  @ApiPropertyOptional({ type: OrderPaymentSummaryDto, isArray: true })
  payments?: OrderPaymentSummaryDto[];

  @ApiPropertyOptional({ type: OrderDeliverySummaryDto, nullable: true })
  delivery?: OrderDeliverySummaryDto | null;

  static from(order: OrderWithRelations): OrderResponseDto {
    return {
      id: order.id,
      code: order.code,
      bookingId: order.bookingId,
      userId: order.userId,
      serviceId: order.serviceId,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      deliveryAddress: order.deliveryAddress,
      status: order.status,
      weightKg: order.weightKg?.toString() ?? null,
      suggestedPrice: order.suggestedPrice?.toString() ?? null,
      totalPrice: order.totalPrice?.toString() ?? null,
      priceNote: order.priceNote,
      pickedUpAt: order.pickedUpAt,
      weighedAt: order.weighedAt,
      pricedAt: order.pricedAt,
      paidAt: order.paidAt,
      completedAt: order.completedAt,
      deliveredAt: order.deliveredAt,
      notes: order.notes,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      service: order.service
        ? {
            id: order.service.id,
            name: order.service.name,
            type: order.service.type,
            unit: order.service.unit,
            price: order.service.price.toString(),
          }
        : null,
      user: order.user
        ? { id: order.user.id, name: order.user.name, phone: order.user.phone }
        : null,
      statusLogs: order.statusLogs?.map((log) => ({
        id: log.id,
        status: log.status,
        actor: log.actor,
        changedByUserId: log.changedByUserId,
        note: log.note,
        changedAt: log.changedAt,
      })),
      payments: order.payments?.map((p) => ({
        id: p.id,
        provider: p.provider,
        providerOrderId: p.providerOrderId,
        grossAmount: p.grossAmount.toString(),
        method: p.method,
        status: p.status,
        paymentUrl: p.paymentUrl,
        paidAt: p.paidAt,
        createdAt: p.createdAt,
      })),
      delivery: order.delivery
        ? {
            id: order.delivery.id,
            address: order.delivery.address,
            courierId: order.delivery.courierId ?? null,
            courierName: order.delivery.courierName,
            courierPhone: order.delivery.courierPhone ?? null,
            dispatchedAt: order.delivery.dispatchedAt,
            deliveredAt: order.delivery.deliveredAt,
            note: order.delivery.note,
          }
        : null,
    };
  }
}
