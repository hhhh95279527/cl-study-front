import { prisma } from "@/lib/prisma";

export async function getOrCreateSession(userId: string, title?: string) {
  let session = await prisma.chatSession.findFirst({
    where: { userId },
    orderBy: { updatedAt: "desc" },
  });

  if (!session) {
    session = await prisma.chatSession.create({
      data: { userId, title: title || "新的对话" },
    });
  }

  return session;
}

export async function getUserSessions(userId: string) {
  return prisma.chatSession.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { messages: true } } },
  });
}

export async function deleteSession(sessionId: string, userId: string) {
  const session = await prisma.chatSession.findFirst({
    where: { id: sessionId, userId },
  });
  if (!session) return false;
  await prisma.chatSession.delete({ where: { id: sessionId } });
  return true;
}
