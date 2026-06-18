import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const topicNames = [
  "Mission prep",
  "Stride Shots",
  "Scripture study",
  "Photography",
];

async function main() {
  await prisma.journal.upsert({
    where: { id: "DLY-001" },
    update: {},
    create: {
      id: "DLY-001",
      type: "DAILY",
      publicSlug: "example-j01-public-view",
      title: "Senior Year",
      startDate: new Date("2024-11-10T00:00:00.000Z"),
      endDate: new Date("2025-10-31T00:00:00.000Z"),
      status: "COMPLETED",
      physicalLocation: "Shelf A",
      description: "First completed Leuchtturm journal.",
      notes: "Seeded example journal. Edit or remove it after setup.",
      topics: {
        create: topicNames.map((name) => ({
          tag: {
            connectOrCreate: {
              where: { name },
              create: { name },
            },
          },
        })),
      },
      importantPages: {
        create: [
          {
            pageNumber: "42",
            shortTitle: "Photography plans",
            description: "Early notes for Stride Shots and senior portraits.",
            tags: {
              create: [
                {
                  tag: {
                    connectOrCreate: {
                      where: { name: "Photography" },
                      create: { name: "Photography" },
                    },
                  },
                },
              ],
            },
          },
        ],
      },
    },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
