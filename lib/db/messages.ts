import { prisma } from "@/lib/prisma";

const MAX_HISTORY = 20;

export async function getMessages(sessionId: string) {
  return prisma.message.findMany({
    where: { sessionId },
    orderBy: { createdAt: "asc" },
    take: MAX_HISTORY,
  });
}

export async function addMessage(
  sessionId: string,
  role: "user" | "assistant",
  content: string
) {
  await prisma.message.create({
    data: { sessionId, role, content },
  });

  const count = await prisma.message.count({ where: { sessionId } });
  if (count > MAX_HISTORY) {
    const toDelete = await prisma.message.findMany({
      where: { sessionId },
      orderBy: { createdAt: "asc" },
      take: count - MAX_HISTORY,
    });
    await prisma.message.deleteMany({
      where: { id: { in: toDelete.map((m) => m.id) } },
    });
  }
}

export async function clearMessages(sessionId: string) {
  await prisma.message.deleteMany({ where: { sessionId } });
}
