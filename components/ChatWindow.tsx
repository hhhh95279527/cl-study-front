"use client";

import { useRef, useEffect, useCallback } from "react";
import { useChatStore } from "@/stores/chat";
import { streamChat } from "@/lib/stream";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import MessageBubble from "./MessageBubble";
import QuickActions from "./QuickActions";

export default function ChatWindow() {
  const {
    messages,
    isLoading,
    addMessage,
    appendToLastAssistant,
    updateLastAssistant,
    setLoading,
    clearMessages,
    addActiveTool,
    removeActiveTool,
    clearActiveTools,
    activeTools,
    addToolCard,
  } = useChatStore();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeTools, scrollToBottom]);

  const sendMessage = useCallback(
    async (text?: string) => {
      const message = text || textareaRef.current?.value.trim();
      if (!message || isLoading) return;

      if (textareaRef.current) textareaRef.current.value = "";

      setLoading(true);
      clearActiveTools();
      addMessage("user", message);
      addMessage("assistant", "");

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await streamChat(
          message,
          {
            onChunk: (chunk) => appendToLastAssistant(chunk),
            onToolCall: (name, label) => {
              addActiveTool(name, label);
              addMessage("tool", `正在${label}...`);
            },
            onToolResult: (name) => {
              removeActiveTool(name);
            },
            onToolData: (name, label, data) => {
              removeActiveTool(name);
              addToolCard(name, label, data);
            },
            onDone: () => {
              clearActiveTools();
              setLoading(false);
            },
            onError: (err) => {
              clearActiveTools();
              updateLastAssistant(`请求失败：${err}`);
              setLoading(false);
            },
          },
          controller.signal
        );
      } catch {
        clearActiveTools();
        setLoading(false);
      }
    },
    [
      isLoading, addMessage, appendToLastAssistant, updateLastAssistant,
      setLoading, addActiveTool, removeActiveTool, clearActiveTools, addToolCard,
    ]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleClear = async () => {
    if (!confirm("确定清除所有对话历史吗？")) return;
    clearMessages();
    try {
      await api.clearHistory();
    } catch {
      // UI already cleared optimistically
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    clearActiveTools();
    setLoading(false);
  };

  return (
    <Card className="flex flex-col h-full shadow-lg shadow-primary/5 overflow-hidden">
      {/* Header */}
      <CardHeader className="flex flex-row items-center justify-between px-8 py-5 border-b space-y-0">
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold text-foreground">
            旅途 · AI 旅行规划助手
          </span>
          <Badge variant="outline" className="text-xs border-primary/30 text-primary bg-primary/5">
            AI 旅行规划师
          </Badge>
        </div>
        <div className="flex gap-2">
          {isLoading && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleStop}
              className="text-xs border-destructive/30 text-destructive hover:bg-destructive/10"
            >
              停止生成
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="text-xs text-muted-foreground"
          >
            清空
          </Button>
        </div>
      </CardHeader>

      {/* Quick Actions */}
      <QuickActions onSelect={(text) => sendMessage(text)} />

      {/* Messages */}
      <CardContent className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {/* Active tool indicators */}
        {activeTools.length > 0 && (
          <div className="flex flex-wrap gap-2 px-4 py-2">
            {activeTools.map((t) => (
              <Badge
                key={t.name}
                variant="secondary"
                className="animate-pulse text-xs gap-1.5 border-primary/20 bg-primary/5 text-primary"
              >
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                {t.label}
              </Badge>
            ))}
          </div>
        )}

        {/* Typing indicator */}
        {isLoading && activeTools.length === 0 && (
          <div className="flex gap-1.5 px-4 py-3">
            <span className="typing-dot w-2 h-2 bg-primary rounded-full" />
            <span className="typing-dot w-2 h-2 bg-primary rounded-full" />
            <span className="typing-dot w-2 h-2 bg-primary rounded-full" />
          </div>
        )}

        <div ref={messagesEndRef} />
      </CardContent>

      {/* Input Area */}
      <div className="flex gap-3 px-6 py-5 border-t items-end">
        <Textarea
          ref={textareaRef}
          rows={2}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder="输入你的旅行问题，Enter 发送（Shift+Enter 换行）"
          className="flex-1 resize-none rounded-xl"
        />
        <Button
          onClick={() => sendMessage()}
          disabled={isLoading}
          className="px-6 py-3 rounded-xl font-medium min-w-[88px]"
        >
          {isLoading ? "规划中..." : "发送"}
        </Button>
      </div>
    </Card>
  );
}
