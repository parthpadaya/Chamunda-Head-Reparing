import { getSessionUser } from "@/lib/server-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return Response.json({ user: null });
  }
  return Response.json({
    user: {
      name: session.name,
      mobile: session.mobile,
      email: session.email,
      role: session.role,
      signedInAt: new Date().toISOString(),
    },
  });
}
