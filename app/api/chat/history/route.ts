import { NextRequest, NextResponse } from "next/server";
import { getOrCreateSession } from "@/lib/db/sessions";
import { getMessages, clearMessages } from "@/lib/db/messages";
import { getUserId } from "@/lib/auth";

export async function GET(request: NextRequest) {
  let userId: string;
  try {
    userId = await getUserId();
  } catch {
    return NextResponse.json({ error: "未认证" }, { status: 401 });
  }

  const session = await getOrCreateSession(userId);
  const messages = await getMessages(session.id);

  return NextResponse.json({
    sessionId: session.id,
    count: messages.length,
    messages: messages.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      time: new Date(m.createdAt).toLocaleTimeString("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    })),
  });
}

export async function DELETE(request: NextRequest) {
  let userId: string;
  try {
    userId = await getUserId();
  } catch {
    return NextResponse.json({ error: "未认证" }, { status: 401 });
  }

  const session = await getOrCreateSession(userId);
  await clearMessages(session.id);

  return NextResponse.json({ success: true });
}
