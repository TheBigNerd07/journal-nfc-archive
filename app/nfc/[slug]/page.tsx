import { createHash } from "node:crypto";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { PublicJournalView } from "@/components/public-journal-view";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

type PublicJournalPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PublicJournalPageProps): Promise<Metadata> {
  const { slug } = await params;
  const journal = await prisma.journal.findUnique({
    where: { publicSlug: slug },
    select: { title: true, publicEnabled: true },
  });
  return {
    title: journal?.publicEnabled ? journal.title : "Journal",
    robots: { index: false, follow: false },
  };
}

export default async function PublicJournalPage({
  params,
}: PublicJournalPageProps) {
  const { slug } = await params;
  const journal = await prisma.journal.findFirst({
    where: { publicSlug: slug, publicEnabled: true },
    include: {
      topics: { include: { tag: true }, orderBy: { tag: { name: "asc" } } },
      importantPages: {
        include: {
          tags: { include: { tag: true }, orderBy: { tag: { name: "asc" } } },
        },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      },
      files: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!journal) notFound();

  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ipHash = forwarded
    ? createHash("sha256")
        .update(`${process.env.SESSION_SECRET || "local"}:${forwarded}`)
        .digest("hex")
        .slice(0, 20)
    : null;
  await prisma.publicAccess.create({
    data: {
      journalId: journal.id,
      ipHash,
      userAgent: requestHeaders.get("user-agent")?.slice(0, 240) || null,
    },
  });

  return <PublicJournalView journal={journal} />;
}
