import { ApiProperty } from '@nestjs/swagger';
import { PaymentStatus, type Payment } from '@prisma/client';

export class PaymentResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  orderId!: string;

  @ApiProperty({ example: 'midtrans' })
  provider!: string;

  @ApiProperty({ example: 'ORD-6X2QAR-1798290096221' })
  providerOrderId!: string;

  @ApiProperty({ type: String, nullable: true })
  providerTransactionId!: string | null;

  @ApiProperty({ example: '5000' })
  grossAmount!: string;

  @ApiProperty({ type: String, nullable: true, example: 'qris' })
  method!: string | null;

  @ApiProperty({ enum: PaymentStatus, example: PaymentStatus.PENDING })
  status!: PaymentStatus;

  @ApiProperty({ type: String, nullable: true })
  paymentToken!: string | null;

  @ApiProperty({ type: String, nullable: true })
  paymentUrl!: string | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  expiresAt!: Date | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  paidAt!: Date | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt!: Date;

  static from(payment: Payment): PaymentResponseDto {
    return {
      id: payment.id,
      orderId: payment.orderId,
      provider: payment.provider,
      providerOrderId: payment.providerOrderId,
      providerTransactionId: payment.providerTransactionId,
      grossAmount: payment.grossAmount.toString(),
      method: payment.method,
      status: payment.status,
      paymentToken: payment.paymentToken,
      paymentUrl: payment.paymentUrl,
      expiresAt: payment.expiresAt,
      paidAt: payment.paidAt,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
    };
  }
}
