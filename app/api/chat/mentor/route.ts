import { supabase } from "@/lib/supabase";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: Request) {
  const { question, conversationId, studentId, teacherId } = await req.json();

  // Call FastAPI RAG service
  const ragResp = await fetch("http://localhost:8000/query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, top_k: 3 }),
  });
  const ragData = await ragResp.json();

  // Save AI message in Supabase
  const { error } = await supabase.from("messages").insert({
    id: uuidv4(),
    conversation_id: conversationId,
    sender_id: "ai", // pseudo id
    receiver_id: studentId,
    content: ragData.answer,
    message_type: "text",
    is_from_ai: true,
    is_read: false,
    is_escalated: false,
    verified: false,
  });

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });

  return new Response(JSON.stringify({ answer: ragData.answer }), { status: 200 });
}
