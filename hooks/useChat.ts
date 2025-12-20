import { useEffect, useRef, useState } from "react";

export type ChatMessage = {
  id: string;
  subject: string;
  roomId?: string;
  senderId: string;
  content: string;
  isFromAI?: boolean;
  createdAt: string;
};

export function useChat(subject: string, userId: string, roomId?: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:3000/api/ws");
    wsRef.current = ws;

    ws.onmessage = (ev) => {
      const data = JSON.parse(ev.data);
      if (data.type === "message") {
        setMessages((prev) => [...prev, data.data]);
      }
    };

    return () => {
      ws.close();
    };
  }, [subject, userId, roomId]);

  const sendMessage = (content: string, askAI = false) => {
    const payload = {
      type: "message",
      subject,
      roomId,
      senderId: userId,
      content,
      askAI,
    };
    wsRef.current?.send(JSON.stringify(payload));
  };

  return { messages, sendMessage };
}
