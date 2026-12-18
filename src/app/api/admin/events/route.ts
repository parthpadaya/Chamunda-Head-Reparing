import { getSessionUser } from "@/lib/server-auth";
import { subscribeAdminEvents } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return new Response("Unauthorized", { status: 401 });
  }

  const encoder = new TextEncoder();
  let cleanup: (() => void) | undefined;

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: string, data: unknown) => {
        try {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
          );
        } catch {
          // Stream closed
        }
      };

      send("connected", { ok: true, at: new Date().toISOString() });

      const unsubscribe = subscribeAdminEvents((ev) => {
        send("update", ev);
      });

      const heartbeat = setInterval(() => {
        send("ping", { at: Date.now() });
      }, 20000);

      // Close cleanly before Vercel's 300s function limit so EventSource reconnects without timeout errors
      const maxLife = setTimeout(() => {
        cleanup?.();
        try {
          controller.close();
        } catch {
          // Already closed
        }
      }, 240000);

      cleanup = () => {
        clearInterval(heartbeat);
        clearTimeout(maxLife);
        unsubscribe();
      };

      req.signal.addEventListener("abort", () => {
        cleanup?.();
        try {
          controller.close();
        } catch {
          // Already closed
        }
      });
    },
    cancel() {
      cleanup?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
