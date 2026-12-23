import { NextResponse, type NextRequest } from "next/server";

const PRIVATE_NOSTORE_PREFIXES = ["/admin", "/login", "/cart", "/wishlist", "/api"];

function isLocalOrPrivateHost(host: string): boolean {
  const hostname = host.split(":")[0]?.toLowerCase() ?? "";
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]" ||
    hostname.endsWith(".local") ||
    hostname.startsWith("192.168.") ||
    hostname.startsWith("10.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname)
  );
}

export function proxy(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "";
  const proto = request.headers.get("x-forwarded-proto");

  // Force encrypted HTTPS on all non-local production traffic so browsers never warn about insecure HTTP
  if (
    process.env.NODE_ENV === "production" &&
    proto === "http" &&
    host &&
    !isLocalOrPrivateHost(host)
  ) {
    const httpsUrl = request.nextUrl.clone();
    httpsUrl.protocol = "https:";
    httpsUrl.host = host;
    return NextResponse.redirect(httpsUrl, 308);
  }

  const response = NextResponse.next();
  const { pathname } = request.nextUrl;

  if (
    !pathname.startsWith("/api/images/") &&
    PRIVATE_NOSTORE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  ) {
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private, max-age=0");
    response.headers.set("Pragma", "no-cache");
    response.headers.set("Expires", "0");
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sw.js|icon.svg|icon-.*\\.png|apple-icon.png|images/|robots.txt|sitemap.xml|manifest.webmanifest).*)",
  ],
};
