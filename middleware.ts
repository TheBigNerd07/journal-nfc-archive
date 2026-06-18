import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "journal_archive_session";

async function expectedToken() {
  const secret = process.env.SESSION_SECRET || "development-only-secret";
  const username = process.env.APP_USERNAME || "archive";
  const password = process.env.APP_PASSWORD || "change-this-password";
  const bytes = new TextEncoder().encode(
    `${secret}\0${username}\0${password}`,
  );
  const digest = await crypto.subtle.digest("SHA-256", bytes);

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function middleware(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const valid = token === (await expectedToken());

  if (valid) return NextResponse.next();

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set(
    "next",
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  );
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/((?!login|nfc/|media/|api/health|sw.js|manifest.webmanifest|offline.html|icon.svg|_next/static|_next/image|favicon.ico|apple-touch-icon.png).*)",
  ],
};
