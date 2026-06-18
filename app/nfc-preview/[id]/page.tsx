import { notFound } from "next/navigation";
import { PublicJournalView } from "@/components/public-journal-view";
import { prisma } from "@/lib/db";

export default async function PublicPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const journal = await prisma.journal.findUnique({
    where: { id: id.toUpperCase() },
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
  return <PublicJournalView journal={journal} preview />;
}
