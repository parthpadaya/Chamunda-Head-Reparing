import { contactSchema } from "@/lib/schemas";
import { updateSiteData } from "@/lib/server-store";

export async function POST(req: Request) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return Response.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const id = `msg-${Date.now().toString(36)}`;
  await updateSiteData((cur) => ({
    ...cur,
    messages: [
      {
        ...parsed.data,
        id,
        status: "new",
        createdAt: new Date().toISOString(),
      },
      ...cur.messages,
    ],
  }));

  return Response.json({ ok: true, id });
}
