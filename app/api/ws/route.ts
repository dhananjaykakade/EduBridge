// app/api/ws/route.ts
import { NextRequest } from "next/server";
import { WebSocketServer } from "ws";
import { randomUUID } from "crypto";

const RAG_ENDPOINT = process.env.RAG_ENDPOINT || "http://localhost:8000/query";

// Keep global instance (hot reload fix in Next.js dev)
let wss: WebSocketServer;
if (!(global as any).wss) {
  (global as any).wss = new WebSocketServer({ noServer: true });
}
wss = (global as any).wss;

// Handle incoming WS connections
wss.on("connection", (ws) => {
  console.log("✅ WS connected");

  ws.on("message", async (msg) => {
    try {
      const data = JSON.parse(msg.toString());

      if (data.type === "message") {
        const message = {
          id: randomUUID(),
          subject: data.subject,
          roomId: data.roomId || "default",
          senderId: data.senderId,
          content: data.content,
          isFromAI: false,
          createdAt: new Date().toISOString(),
        };

        // Broadcast to all clients
        wss.clients.forEach((client: any) => {
          if (client.readyState === 1) {
            client.send(JSON.stringify({ type: "message", data: message }));
          }
        });

        // Ask AI (FastAPI RAG)
        if (data.askAI) {
          const resp = await fetch(RAG_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: data.content, top_k: 3 }),
          });
          const rag = await resp.json();

          const aiMessage = {
            id: randomUUID(),
            subject: data.subject,
            roomId: data.roomId || "default",
            senderId: "AI",
            content: rag.answer || "AI failed to respond.",
            isFromAI: true,
            createdAt: new Date().toISOString(),
          };

          wss.clients.forEach((client: any) => {
            if (client.readyState === 1) {
              client.send(JSON.stringify({ type: "message", data: aiMessage }));
            }
          });
        }
      }
    } catch (err) {
      console.error("WS error:", err);
    }
  });

  ws.on("close", () => console.log("🔌 WS closed"));
});

// ✅ WebSocket upgrade handler
export async function GET(req: NextRequest) {
  const { socket } = (req as any);

  if (!socket.server.wss) {
    socket.server.wss = wss;

    socket.server.on("upgrade", (request: any, socket: any, head: any) => {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    });
  }

  return new Response("WS server ready", { status: 200 });
}
