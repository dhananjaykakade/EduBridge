"use client";

import { useState } from "react";
import { useChat } from "@/hooks/useChat";

export default function ChatBox({ conversationId, currentUserId, partnerId }: { conversationId: string; currentUserId: string; partnerId: string }) {
  const { messages, sendMessage } = useChat(conversationId);
  const [input, setInput] = useState("");

  const handleSend = async () => {
    if (!input.trim()) return;
    await sendMessage({
      sender_id: currentUserId,
      receiver_id: partnerId,
      content: input,
      message_type: "text",
      is_read: false,
      is_from_ai: false,
      is_escalated: false,
      verified: false,
    });
    setInput("");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-2 p-2">
        {messages.map((m) => (
          <div key={m.id} className={`p-2 rounded ${m.is_from_ai ? "bg-blue-100" : m.sender_id === currentUserId ? "bg-green-100" : "bg-gray-100"}`}>
            <p>{m.content}</p>
            {m.is_from_ai && (
              <p className="text-xs text-gray-500">
                {m.verified ? "✅ Verified by Teacher" : "⏳ Awaiting Teacher Verification"}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="flex border-t">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 p-2"
          placeholder="Type your message..."
        />
        <button onClick={handleSend} className="p-2 bg-accent text-white">
          Send
        </button>
      </div>
    </div>
  );
}
