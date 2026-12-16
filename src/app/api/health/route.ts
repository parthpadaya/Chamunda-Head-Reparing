import { isDatabaseConnected } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const connected = await isDatabaseConnected();
  return Response.json({
    ok: true,
    db: connected ? "connected" : "not-configured",
  });
}
