import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

const allowedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "application/pdf",
]);

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const journal = await prisma.journal.findUnique({ where: { id } });
  if (!journal) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a file." }, { status: 400 });
  }
  if (!allowedTypes.has(file.type) || file.size > 15 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Use a JPG, PNG, WebP, HEIC, or PDF up to 15 MB." },
      { status: 400 },
    );
  }

  const extension = path.extname(file.name).toLowerCase().slice(0, 12);
  const storedName = `${randomUUID()}${extension}`;
  const uploadRoot =
    process.env.UPLOAD_DIR || path.join(process.cwd(), "data", "uploads");
  await mkdir(uploadRoot, { recursive: true });
  await writeFile(
    path.join(uploadRoot, storedName),
    Buffer.from(await file.arrayBuffer()),
  );
  const record = await prisma.journalFile.create({
    data: {
      id: randomUUID(),
      journalId: id,
      originalName: file.name.slice(0, 200),
      storedName,
      mimeType: file.type,
      size: file.size,
    },
  });
  return NextResponse.json({ id: record.id, name: record.originalName });
}
