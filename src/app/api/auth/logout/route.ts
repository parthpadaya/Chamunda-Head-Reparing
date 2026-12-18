import { cookies } from "next/headers";
import { assertSameOrigin, noStoreJson } from "@/lib/security";
import { SESSION_COOKIE } from "@/lib/server-auth";

export async function POST(req: Request) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete("chr_session");
  return noStoreJson(
    { ok: true },
    {
      headers: {
        "Clear-Site-Data": '"cache"',
      },
    },
  );
}
