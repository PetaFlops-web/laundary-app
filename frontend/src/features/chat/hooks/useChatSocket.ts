import { useEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import { useAuthStore } from '../../auth/hooks/useAuthStore'
import type { ChatSocketError, IncomingMessage } from '../types/chat.dto'

interface ReadPayload {
  conversationId: string
  readAt: string
  upToMessageId: string
}

interface UseChatSocketOptions {
  onMessage?: (message: IncomingMessage) => void
  onRead?: (payload: ReadPayload) => void
  onError?: (error: ChatSocketError) => void
}

export interface ChatSocketState {
  isConnected: boolean
  /** Kirim pesan. Admin wajib menyertakan `conversationId`. */
  sendMessage: (input: { body: string; orderId?: string; conversationId?: string }) => boolean
  /** Tandai pesan dibaca. Admin wajib menyertakan `conversationId`. */
  markRead: (input: { upToMessageId: string; conversationId?: string }) => boolean
}

/**
 * FR-60/FR-62: koneksi Socket.IO ke gateway `/chat` dengan token Bearer.
 * Handshake memakai `auth: { token }`; `path` default `/socket.io`
 * (diproksi Vite ke backend saat dev).
 */
export function useChatSocket({
  onMessage,
  onRead,
  onError,
}: UseChatSocketOptions): ChatSocketState {
  const accessToken = useAuthStore((state) => state.accessToken)
  const socketRef = useRef<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  // Callback disimpan di ref lewat efek (bukan saat render) supaya koneksi socket
  // tidak perlu dibangun ulang setiap render — dan tetap patuh aturan react-hooks/refs.
  const messageRef = useRef(onMessage)
  const readRef = useRef(onRead)
  const errorRef = useRef(onError)

  useEffect(() => {
    messageRef.current = onMessage
  }, [onMessage])

  useEffect(() => {
    readRef.current = onRead
  }, [onRead])

  useEffect(() => {
    errorRef.current = onError
  }, [onError])

  useEffect(() => {
    if (!accessToken) {
      return
    }

    const socket = io('/chat', {
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
    })

    socketRef.current = socket

    socket.on('connect', () => setIsConnected(true))
    socket.on('disconnect', () => setIsConnected(false))
    socket.on('message:new', (payload: IncomingMessage) => messageRef.current?.(payload))
    socket.on('message:read', (payload: ReadPayload) => readRef.current?.(payload))
    socket.on('error', (payload: ChatSocketError) => errorRef.current?.(payload))

    return () => {
      socket.removeAllListeners()
      socket.disconnect()
      socketRef.current = null
      setIsConnected(false)
    }
  }, [accessToken])

  const sendMessage = (input: {
    body: string
    orderId?: string
    conversationId?: string
  }): boolean => {
    const socket = socketRef.current

    if (!socket?.connected) {
      return false
    }

    socket.emit('message:send', input)
    return true
  }

  const markRead = (input: { upToMessageId: string; conversationId?: string }): boolean => {
    const socket = socketRef.current

    if (!socket?.connected) {
      return false
    }

    socket.emit('message:read', input)
    return true
  }

  return { isConnected, sendMessage, markRead }
}
