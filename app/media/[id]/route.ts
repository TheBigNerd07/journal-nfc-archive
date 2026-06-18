import { readFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { makeSessionToken, SESSION_COOKIE } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const file = await prisma.journalFile.findUnique({
    where: { id },
    include: {
      journal: {
        select: { publicEnabled: true, publicShowFiles: true },
      },
    },
  });
  if (!file) return new NextResponse("Not found", { status: 404 });

  const cookieStore = await cookies();
  const signedIn =
    cookieStore.get(SESSION_COOKIE)?.value === makeSessionToken();
  const publiclyVisible =
    file.journal.publicEnabled && file.journal.publicShowFiles;
  if (!signedIn && !publiclyVisible) {
    return new NextResponse("Not found", { status: 404 });
  }

  const uploadRoot =
    process.env.UPLOAD_DIR || path.join(process.cwd(), "data", "uploads");
  try {
    const bytes = await readFile(path.join(uploadRoot, file.storedName));
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Disposition": `inline; filename="${file.originalName.replaceAll('"', "")}"`,
        "Cache-Control": publiclyVisible
          ? "public, max-age=300"
          : "private, no-store",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
