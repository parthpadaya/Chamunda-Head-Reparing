import { orderSchema } from "@/lib/schemas";
import { getFullSiteData, updateSiteData } from "@/lib/server-store";
import type { OrderItemLine, OrderRecord } from "@/lib/site-defaults";

interface IncomingLine {
  id: string;
  qty: number;
}

export async function POST(req: Request) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return Response.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const body = (raw ?? {}) as { items?: IncomingLine[] } & Record<string, unknown>;
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const cartLines = Array.isArray(body.items) ? body.items : [];
  if (cartLines.length === 0) {
    return Response.json({ error: "Your cart is empty." }, { status: 400 });
  }

  const site = await getFullSiteData();
  const orderItems: OrderItemLine[] = [];
  for (const line of cartLines) {
    const product = site.products.find((p) => p.id === line.id);
    if (!product) continue;
    const qty = Math.max(1, Math.min(99, Math.round(Number(line.qty) || 1)));
    orderItems.push({
      productId: product.id,
      name: product.name,
      partNumber: product.partNumber,
      qty,
      unitPrice: product.price,
    });
  }

  if (orderItems.length === 0) {
    return Response.json({ error: "No valid products in cart." }, { status: 400 });
  }

  const subtotal = orderItems.reduce(
    (sum, item) => sum + (item.unitPrice ?? 0) * item.qty,
    0,
  );

  const reference = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
  const order: OrderRecord = {
    id: `ord-${Date.now().toString(36)}`,
    reference,
    name: parsed.data.name,
    mobile: parsed.data.mobile,
    fulfillment: parsed.data.fulfillment,
    notes: parsed.data.notes || undefined,
    items: orderItems,
    subtotal,
    status: "new",
    createdAt: new Date().toISOString(),
  };

  await updateSiteData((cur) => ({
    ...cur,
    orders: [order, ...cur.orders],
  }));

  return Response.json({ ok: true, order });
}
