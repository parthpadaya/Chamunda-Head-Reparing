import { orderPayloadSchema } from "@/lib/schemas";
import {
  assertSameOrigin,
  checkRateLimit,
  getClientIp,
  noStoreJson,
  rateLimitResponse,
} from "@/lib/security";
import { createOrderRecord, getFullSiteData } from "@/lib/server-store";
import type { OrderItemLine, OrderRecord } from "@/lib/site-defaults";

export async function POST(req: Request) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const ip = getClientIp(req);
  const ipLimit = checkRateLimit({
    key: `order-ip:${ip}`,
    limit: 15,
    windowMs: 15 * 60 * 1000,
  });
  if (!ipLimit.allowed) {
    return rateLimitResponse(
      ipLimit.retryAfterSec,
      `Too many order requests from your network. Please wait ${ipLimit.retryAfterSec}s.`,
    );
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return noStoreJson({ error: "Invalid request payload" }, { status: 400 });
  }

  const parsed = orderPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    return noStoreJson(
      { error: parsed.error.issues[0]?.message ?? "Validation failed" },
      { status: 400 },
    );
  }

  const site = await getFullSiteData();
  const orderItems: OrderItemLine[] = [];
  for (const line of parsed.data.items) {
    const product = site.products.find((p) => p.id === line.id);
    if (!product) continue;
    orderItems.push({
      productId: product.id,
      name: product.name,
      partNumber: product.partNumber,
      qty: line.qty,
      unitPrice: product.price,
    });
  }

  if (orderItems.length === 0) {
    return noStoreJson({ error: "No valid products in cart." }, { status: 400 });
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
    address: parsed.data.address,
    fulfillment: parsed.data.fulfillment,
    notes: parsed.data.notes || undefined,
    items: orderItems,
    subtotal,
    status: "new",
    createdAt: new Date().toISOString(),
  };

  await createOrderRecord(order);
  return noStoreJson({ ok: true, order });
}
