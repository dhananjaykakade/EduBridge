// hooks/useWebSocket.ts
import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Message } from '@/types';

export const useWebSocket = (userId: string, userRole: string, subjects: string[]) => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    // Initialize socket connection
    socketRef.current = io(process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000');

    socketRef.current.on('connect', () => {
      setIsConnected(true);
      // Authenticate with server
      socketRef.current?.emit('authenticate', { userId, userRole, subjects });
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
    });

    socketRef.current.on('new_message', (message: Message) => {
      setMessages(prev => [...prev, message]);
    });

    socketRef.current.on('message_updated', (updatedMessage: Message) => {
      setMessages(prev => prev.map(msg => 
        msg.id === updatedMessage.id ? updatedMessage : msg
      ));
    });

    socketRef.current.on('error', (error: { message: string }) => {
      console.error('WebSocket error:', error);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [userId, userRole, subjects]);

  const sendMessage = (content: string, subject: string, receiverId?: string, isFromAI = false) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('send_message', {
        content,
        receiverId,
        subject,
        isFromAI,
      });
    }
  };

  const updateMessage = (messageId: string, correctedContent: string) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('update_message', {
        messageId,
        correctedContent,
      });
    }
  };

  return {
    isConnected,
    messages,
    sendMessage,
    updateMessage,
  };
};