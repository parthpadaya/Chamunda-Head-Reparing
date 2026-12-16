import { cookies } from "next/headers";
import { createSessionToken, SESSION_COOKIE } from "@/lib/server-auth";
import { authenticateServerUser } from "@/lib/server-store";

export async function POST(req: Request) {
  let body: { identifier?: string; password?: string };
  try {
    body = (await req.json()) as { identifier?: string; password?: string };
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const identifier = (body.identifier ?? "").trim();
  const password = body.password ?? "";
  if (!identifier || !password) {
    return Response.json({ error: "Identifier and password are required." }, { status: 400 });
  }

  const res = await authenticateServerUser(identifier, password, req.headers.get("user-agent"));
  if (!res.ok) {
    return Response.json({ error: res.error }, { status: 401 });
  }

  const token = createSessionToken({
    sub: res.user.id,
    name: res.user.name,
    mobile: res.user.mobile,
    email: res.user.email,
    role: res.user.role,
  });

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });

  return Response.json({
    ok: true,
    user: {
      name: res.user.name,
      mobile: res.user.mobile,
      email: res.user.email,
      role: res.user.role,
      signedInAt: new Date().toISOString(),
    },
  });
}
