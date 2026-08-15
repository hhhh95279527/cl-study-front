"use client";

import { memo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Card, CardContent } from "@/components/ui/card";
import { ToolCardRenderer } from "@/components/tool-cards";
import type { ChatMessage } from "@/stores/chat";

const MessageBubble = memo(function MessageBubble({
  message,
}: {
  message: ChatMessage;
}) {
  const isUser = message.role === "user";
  const isTool = message.role === "tool";
  const isToolCard = message.role === "tool_card";

  if (isToolCard && message.toolData && message.toolName) {
    return (
      <div className="flex mb-5 justify-start w-full max-w-[72%] max-sm:max-w-[90%]">
        <ToolCardRenderer name={message.toolName} data={message.toolData} />
      </div>
    );
  }

  if (isTool) {
    return (
      <div className="flex mb-2 justify-start">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/50 border border-border/50">
          <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
          <span className="text-sm text-muted-foreground">{message.content}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex mb-5 ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[72%] max-sm:max-w-[90%] ${
          isUser ? "" : "w-full max-w-[72%] max-sm:max-w-[90%]"
        }`}
      >
        {isUser ? (
          <div className="px-5 py-3.5 rounded-2xl bg-primary/10 text-foreground break-words">
            <div className="whitespace-pre-wrap text-sm">{message.content}</div>
            <div className="text-xs mt-1.5 text-right text-primary/50">
              {message.time}
            </div>
          </div>
        ) : (
          <Card className="shadow-sm border">
            <CardContent className="p-5">
              <div className="prose prose-sm max-w-none prose-headings:text-foreground prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-pre:bg-muted prose-pre:border prose-pre:rounded-lg">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {message.content}
                </ReactMarkdown>
              </div>
              <div className="text-xs mt-2 text-right text-muted-foreground">
                {message.time}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
});

export default MessageBubble;
