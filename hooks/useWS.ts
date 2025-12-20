import { useEffect, useRef } from "react";

export function useWS() {
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:3000/api/ws");
    wsRef.current = ws;

    ws.onopen = () => console.log("✅ WS connected");
    ws.onmessage = (event) => console.log("📩", event.data);
    ws.onclose = () => console.log("🔌 WS closed");

    return () => ws.close();
  }, []);

  function sendMessage(msg: any) {
    wsRef.current?.send(JSON.stringify(msg));
  }

  return { sendMessage };
}
