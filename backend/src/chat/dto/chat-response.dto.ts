import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  Conversation,
  Message,
  User,
} from '@prisma/client';

type ConversationWithRelations = Conversation & {
  user?: User | null;
  messages?: Message[];
  _count?: { messages: number };
};

type MessageWithRelations = Message & {
  sender?: User | null;
};

export class ChatParticipantDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  phone!: string;
}

export class ConversationResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  userId!: string;

  @ApiProperty({ type: String, format: 'date-time' })
  lastMessageAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  @ApiPropertyOptional({ type: ChatParticipantDto, nullable: true })
  user?: ChatParticipantDto | null;

  @ApiPropertyOptional({ example: 0 })
  unreadCount?: number;

  static from(conv: ConversationWithRelations, unreadCount?: number): ConversationResponseDto {
    return {
      id: conv.id,
      userId: conv.userId,
      lastMessageAt: conv.lastMessageAt,
      createdAt: conv.createdAt,
      user: conv.user
        ? { id: conv.user.id, name: conv.user.name, phone: conv.user.phone }
        : null,
      unreadCount: unreadCount ?? 0,
    };
  }
}

export class MessageResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  conversationId!: string;

  @ApiProperty()
  senderId!: string;

  @ApiProperty({ example: 'CUSTOMER' })
  senderRole!: string;

  @ApiProperty({ type: String, nullable: true })
  orderId!: string | null;

  @ApiProperty({ example: 'Halo admin, pesanan sudah bisa diambil?' })
  body!: string;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  readAt!: Date | null;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt!: Date;

  static from(msg: MessageWithRelations): MessageResponseDto {
    return {
      id: msg.id,
      conversationId: msg.conversationId,
      senderId: msg.senderId,
      senderRole: msg.senderRole,
      orderId: msg.orderId,
      body: msg.body,
      readAt: msg.readAt,
      createdAt: msg.createdAt,
    };
  }
}
