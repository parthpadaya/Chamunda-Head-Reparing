import { cookies } from "next/headers";
import { registerApiSchema } from "@/lib/schemas";
import { createSessionToken, SESSION_COOKIE } from "@/lib/server-auth";
import { registerServerUser } from "@/lib/server-store";

export async function POST(req: Request) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = registerApiSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const res = await registerServerUser(
    {
      name: parsed.data.name,
      mobile: parsed.data.mobile,
      email: parsed.data.email,
      password: parsed.data.password,
    },
    req.headers.get("user-agent"),
  );

  if (!res.ok) {
    return Response.json({ error: res.error }, { status: 409 });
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
