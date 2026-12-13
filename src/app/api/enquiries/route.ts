import { repairSchema } from "@/lib/schemas";
import { updateSiteData } from "@/lib/server-store";

export async function POST(req: Request) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return Response.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const body = (raw ?? {}) as Record<string, unknown>;
  const parsed = repairSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const fileNames = Array.isArray(body.fileNames)
    ? body.fileNames.filter((x): x is string => typeof x === "string").slice(0, 5)
    : [];

  const reference = `CHR-${Math.floor(100000 + Math.random() * 900000)}`;
  const id = `enq-${Date.now().toString(36)}`;

  await updateSiteData((cur) => ({
    ...cur,
    enquiries: [
      {
        ...parsed.data,
        id,
        reference,
        fileNames,
        status: "new",
        createdAt: new Date().toISOString(),
      },
      ...cur.enquiries,
    ],
  }));

  return Response.json({ ok: true, reference, id });
}
