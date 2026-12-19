import {
  assertSameOrigin,
  checkRateLimit,
  getClientIp,
  noStoreJson,
  rateLimitResponse,
} from "@/lib/security";
import { getSessionUser } from "@/lib/server-auth";
import { saveUploadedImage } from "@/lib/server-store";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

function detectRasterMime(buf: Buffer): "image/jpeg" | "image/png" | "image/webp" | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }
  // WebP: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export async function POST(req: Request) {
  const csrfError = assertSameOrigin(req);
  if (csrfError) return csrfError;

  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return noStoreJson({ error: "Admin authentication required" }, { status: 401 });
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit({
    key: `admin-upload:${ip}`,
    limit: 40,
    windowMs: 15 * 60 * 1000,
  });
  if (!limit.allowed) {
    return rateLimitResponse(
      limit.retryAfterSec,
      `Upload limit reached. Wait ${limit.retryAfterSec}s before uploading more photos.`,
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return noStoreJson({ error: "Expected multipart form upload." }, { status: 400 });
  }

  const file = form.get("file");
  if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function") {
    return noStoreJson({ error: "No image file provided." }, { status: 400 });
  }

  if (file.size <= 0) {
    return noStoreJson({ error: "Uploaded file is empty." }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return noStoreJson(
      { error: "Image is too large (max 4 MB after compression)." },
      { status: 400 },
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const detectedMime = detectRasterMime(bytes);
  if (!detectedMime) {
    return noStoreJson(
      { error: "Unsupported image format. Upload a JPG, PNG, or WebP photo." },
      { status: 400 },
    );
  }

  const saved = await saveUploadedImage({
    mimeType: detectedMime,
    dataBase64: bytes.toString("base64"),
    bytes: bytes.length,
  });

  return noStoreJson({ ok: true, id: saved.id, url: saved.url });
}
