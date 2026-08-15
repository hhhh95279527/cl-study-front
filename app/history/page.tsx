"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useChatStore } from "@/stores/chat";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import SideBar from "@/components/SideBar";

interface HistoryMessage {
  id: string;
  role: string;
  content: string;
  time: string;
}

export default function HistoryPage() {
  const router = useRouter();
  const { clearMessages } = useChatStore();
  const [history, setHistory] = useState<HistoryMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const historyData = await api.getHistory();
      setHistory(historyData.messages || []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleClear = async () => {
    if (!confirm("确定清除所有对话历史吗？")) return;
    setHistory([]);
    clearMessages();
    try {
      await api.clearHistory();
    } catch {
      // UI already cleared optimistically
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <SideBar />
      <main className="flex-1 flex flex-col overflow-hidden p-6">
        <Card className="flex-shrink-0 mb-5">
          <CardContent className="flex items-center justify-between px-8 py-5">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/")}
              >
                返回对话
              </Button>
              <h2 className="text-xl font-bold">对话历史</h2>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClear}
              className="border-destructive/30 text-destructive hover:bg-destructive/10"
            >
              清除历史
            </Button>
          </CardContent>
        </Card>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex gap-1.5">
                <span className="typing-dot w-2 h-2 bg-primary rounded-full" />
                <span className="typing-dot w-2 h-2 bg-primary rounded-full" />
                <span className="typing-dot w-2 h-2 bg-primary rounded-full" />
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-20 text-muted-foreground">{error}</div>
          ) : history.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">暂无对话历史</div>
          ) : (
            <div className="flex flex-col gap-5 max-w-3xl mx-auto">
              {history.map((msg, i) => (
                <Card
                  key={msg.id || i}
                  className={`border-l-[3px] ${
                    msg.role === "user"
                      ? "border-l-primary"
                      : "border-l-chart-2"
                  }`}
                >
                  <CardContent className="p-6">
                    <div className="flex justify-between items-center mb-4">
                      <Badge
                        variant={msg.role === "user" ? "secondary" : "outline"}
                        className={
                          msg.role === "assistant"
                            ? "border-chart-2/30 text-chart-2 bg-chart-2/5"
                            : ""
                        }
                      >
                        {msg.role === "user" ? "我" : "AI 旅行师"}
                      </Badge>
                      <span className="text-xs text-muted-foreground">#{i + 1}</span>
                    </div>
                    <div className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                      {msg.content}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
