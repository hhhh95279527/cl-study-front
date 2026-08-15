import { NextRequest, NextResponse } from "next/server";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { graph } from "@/lib/agent/graph";
import { config } from "@/lib/llm/config";
import { getOrCreateSession } from "@/lib/db/sessions";
import { getMessages, addMessage } from "@/lib/db/messages";
import { getUserId } from "@/lib/auth";

export async function POST(request: NextRequest) {
  let userId: string;
  try {
    userId = await getUserId();
  } catch {
    return NextResponse.json({ error: "未认证" }, { status: 401 });
  }

  let body: { message: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "无效请求" }, { status: 400 });
  }

  const { message } = body;
  if (!message?.trim()) {
    return NextResponse.json({ error: "消息不能为空" }, { status: 400 });
  }

  const session = await getOrCreateSession(userId);
  const sessionId = session.id;

  const history = await getMessages(sessionId);
  const langchainMessages = history.map((m) =>
    m.role === "user" ? new HumanMessage(m.content) : new AIMessage(m.content)
  );

  const result = await graph.invoke(
    { messages: [...langchainMessages, new HumanMessage(message)] },
    { recursionLimit: config.agent.maxIterations * 2 }
  );

  const lastAI = [...result.messages]
    .reverse()
    .find((m: any) => m instanceof AIMessage);
  const content = lastAI?.content?.toString() || "抱歉，无法处理您的请求";

  await addMessage(sessionId, "user", message);
  await addMessage(sessionId, "assistant", content);

  return NextResponse.json({
    sessionId,
    content,
    role: "assistant",
  });
}
