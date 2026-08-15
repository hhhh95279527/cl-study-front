import { NextRequest, NextResponse } from "next/server";
import { getUserSessions } from "@/lib/db/sessions";
import { getUserId } from "@/lib/auth";

export async function GET(request: NextRequest) {
  let userId: string;
  try {
    userId = await getUserId();
  } catch {
    return NextResponse.json({ error: "未认证" }, { status: 401 });
  }

  const sessions = await getUserSessions(userId);

  return NextResponse.json({
    sessions: sessions.map((s) => ({
      id: s.id,
      title: s.title,
      messageCount: s._count.messages,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
    })),
  });
}
