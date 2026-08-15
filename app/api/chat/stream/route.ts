import { NextRequest } from "next/server";
import { HumanMessage, AIMessage } from "@langchain/core/messages";
import { graph } from "@/lib/agent/graph";
import { config } from "@/lib/llm/config";
import { getOrCreateSession } from "@/lib/db/sessions";
import { getMessages, addMessage } from "@/lib/db/messages";
import { getUserId } from "@/lib/auth";
import { toolParsers } from "@/lib/tools/parsers";

const TOOL_LABELS: Record<string, string> = {
  get_weather: "查询天气",
  get_attractions: "推荐景点",
  generate_itinerary: "生成行程",
  calculate_budget: "计算预算",
  check_visa: "查询签证",
  convert_currency: "货币换算",
  generate_packing_list: "生成打包清单",
  translate_phrases: "翻译短语",
};

export async function POST(request: NextRequest) {
  let userId: string;
  try {
    userId = await getUserId();
  } catch {
    return new Response(JSON.stringify({ error: "未认证" }), { status: 401 });
  }

  let body: { message: string };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "无效请求" }), { status: 400 });
  }

  const { message } = body;
  if (!message?.trim()) {
    return new Response(JSON.stringify({ error: "消息不能为空" }), { status: 400 });
  }

  const session = await getOrCreateSession(userId);
  const sessionId = session.id;

  const history = await getMessages(sessionId);
  const langchainMessages = history.map((m) =>
    m.role === "user" ? new HumanMessage(m.content) : new AIMessage(m.content)
  );

  const messages = [...langchainMessages, new HumanMessage(message)];

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let fullContent = "";
      const emittedTools = new Set<string>();

      function send(type: string, data: Record<string, unknown>) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type, ...data })}\n\n`)
        );
      }

      try {
        const eventStream = await graph.stream(
          { messages },
          { streamMode: "messages", recursionLimit: config.agent.maxIterations * 2 }
        );

        for await (const [msg, meta] of eventStream) {
          const nodeName = meta.langgraph_node as string;

          if (nodeName === "agent") {
            const toolCalls = (msg as any).tool_calls;
            if (toolCalls && toolCalls.length > 0) {
              for (const tc of toolCalls) {
                const name = tc.name as string;
                if (name && !emittedTools.has(name)) {
                  emittedTools.add(name);
                  send("tool_call", {
                    name,
                    label: TOOL_LABELS[name] || name,
                  });
                }
              }
            }

            if (msg.content) {
              const chunk = typeof msg.content === "string" ? msg.content : "";
              if (chunk) {
                fullContent += chunk;
                send("text", { content: chunk });
              }
            }
          }

          if (nodeName === "tools") {
            const toolName = (msg as any).name as string;
            const toolContent = (msg as any).content as string;
            if (toolName) {
              send("tool_result", {
                name: toolName,
                label: TOOL_LABELS[toolName] || toolName,
              });
              // Extract structured data for card rendering
              const parser = toolParsers[toolName];
              if (parser && toolContent) {
                const data = parser(toolContent);
                if (data) {
                  send("tool_data", {
                    name: toolName,
                    label: TOOL_LABELS[toolName] || toolName,
                    data,
                  });
                }
              }
            }
          }
        }

        await addMessage(sessionId, "user", message);
        await addMessage(sessionId, "assistant", fullContent);

        send("done", {});
      } catch (error) {
        send("error", { message: (error as Error).message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
