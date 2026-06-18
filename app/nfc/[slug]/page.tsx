import { createHash } from "node:crypto";
import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { PublicJournalView } from "@/components/public-journal-view";
import { makeSessionToken, SESSION_COOKIE } from "@/lib/auth";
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
  const journal = await prisma.journal.findUnique({
    where: { publicSlug: slug },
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

  if (!journal.publicEnabled) {
    const cookieStore = await cookies();
    const signedIn =
      cookieStore.get(SESSION_COOKIE)?.value === makeSessionToken();
    if (signedIn) redirect(`/j/${encodeURIComponent(journal.id)}`);
    redirect(`/login?next=${encodeURIComponent(`/nfc/${slug}`)}`);
  }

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
