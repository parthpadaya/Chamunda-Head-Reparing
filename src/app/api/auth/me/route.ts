import { noStoreJson } from "@/lib/security";
import { getSessionUser } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return noStoreJson({ user: null });
  }
  return noStoreJson({
    user: {
      name: session.name,
      mobile: session.mobile,
      email: session.email,
      role: session.role,
      signedInAt: new Date().toISOString(),
    },
  });
}
