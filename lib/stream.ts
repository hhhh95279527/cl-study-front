import { createParser } from "eventsource-parser";

export interface StreamCallbacks {
  onChunk: (content: string) => void;
  onToolCall: (name: string, label: string) => void;
  onToolResult: (name: string, label: string) => void;
  onToolData: (name: string, label: string, data: Record<string, unknown>) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

export async function streamChat(
  message: string,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const { onChunk, onToolCall, onToolResult, onToolData, onDone, onError } = callbacks;

  try {
    const resp = await fetch("/api/chat/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
      signal,
    });

    if (!resp.ok) {
      if (resp.status === 401) {
        onError("请先登录");
        return;
      }
      throw new Error(`HTTP ${resp.status}`);
    }

    const parser = createParser({
      onEvent(event) {
        try {
          const data = JSON.parse(event.data);
          switch (data.type) {
            case "text":
              onChunk(data.content);
              break;
            case "tool_call":
              onToolCall(data.name, data.label);
              break;
            case "tool_result":
              onToolResult(data.name, data.label);
              break;
            case "tool_data":
              onToolData(data.name, data.label, data.data);
              break;
            case "done":
              onDone();
              break;
            case "error":
              onError(data.message || "未知错误");
              break;
          }
        } catch {
          // Ignore malformed JSON
        }
      },
    });

    const reader = resp.body?.getReader();
    if (!reader) {
      onError("无法读取响应流");
      return;
    }

    const decoder = new TextDecoder();
    let done = false;

    while (!done) {
      const { value, done: streamDone } = await reader.read();
      done = streamDone;
      if (value) {
        parser.feed(decoder.decode(value, { stream: !done }));
      }
    }
  } catch (err) {
    if ((err as Error).name !== "AbortError") {
      onError((err as Error).message);
    }
  }
}
