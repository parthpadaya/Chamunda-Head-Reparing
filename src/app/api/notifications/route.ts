import { noStoreJson } from "@/lib/security";
import { getSessionUser } from "@/lib/server-auth";
import { getNotificationsForSession } from "@/lib/server-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSessionUser();
  const notifications = await getNotificationsForSession(session);
  return noStoreJson({ notifications });
}
