import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  const { messageId, teacherId, verified, correctedContent } = await req.json();

  const { error } = await supabase.from("messages").update({
    verified,
    content: correctedContent || undefined,
    verification_notes: correctedContent ? "Corrected by teacher" : null,
    sender_id: teacherId,
  }).eq("id", messageId);

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 });

  return new Response(JSON.stringify({ success: true }), { status: 200 });
}
