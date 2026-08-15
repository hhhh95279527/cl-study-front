import { create } from "zustand";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "tool" | "tool_card";
  content: string;
  time: string;
  toolName?: string;
  toolLabel?: string;
  toolData?: Record<string, unknown>;
}

function timeStr() {
  return new Date().toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function findLastAssistant(msgs: ChatMessage[]): number {
  for (let i = msgs.length - 1; i >= 0; i--) {
    if (msgs[i].role === "assistant") return i;
  }
  return -1;
}

interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  sidebarCollapsed: boolean;
  currentSessionId: string | null;
  activeTools: { name: string; label: string }[];

  addMessage: (role: ChatMessage["role"], content: string) => ChatMessage;
  updateLastAssistant: (content: string) => void;
  appendToLastAssistant: (chunk: string) => void;
  clearMessages: () => void;
  setLoading: (val: boolean) => void;
  toggleSidebar: () => void;
  setSessionId: (id: string) => void;
  addActiveTool: (name: string, label: string) => void;
  removeActiveTool: (name: string) => void;
  clearActiveTools: () => void;
  addToolCard: (name: string, label: string, data: Record<string, unknown>) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [
    {
      id: String(Date.now()),
      role: "assistant",
      content: `你好！我是**旅途**，你的 AI 旅行规划师！

我可以帮你：
- 规划详细逐日行程
- 查询目的地天气
- 估算旅行预算
- 确认签证要求
- 生成打包清单
- 货币换算
- 旅行短语翻译

告诉我你想去哪里，玩几天，我来帮你搞定！`,
      time: timeStr(),
    },
  ],
  isLoading: false,
  sidebarCollapsed: false,
  currentSessionId: null,
  activeTools: [],

  addMessage: (role, content) => {
    const msg: ChatMessage = {
      id: String(Date.now() + Math.random()),
      role,
      content,
      time: timeStr(),
    };
    set((s) => ({ messages: [...s.messages, msg] }));
    return msg;
  },

  updateLastAssistant: (content) => {
    set((s) => {
      const msgs = [...s.messages].filter((m) => m.role !== "tool");
      const idx = findLastAssistant(msgs);
      if (idx >= 0) {
        msgs[idx] = { ...msgs[idx], content };
      }
      return { messages: msgs };
    });
  },

  appendToLastAssistant: (chunk) => {
    set((s) => {
      const msgs = [...s.messages].filter((m) => m.role !== "tool");
      const idx = findLastAssistant(msgs);
      if (idx >= 0) {
        msgs[idx] = { ...msgs[idx], content: msgs[idx].content + chunk };
      }
      return { messages: msgs };
    });
  },

  clearMessages: () => {
    set({
      messages: [
        {
          id: String(Date.now()),
          role: "assistant",
          content: "对话已清除，随时开始新的旅行规划！",
          time: timeStr(),
        },
      ],
    });
  },

  setLoading: (val) => set({ isLoading: val }),

  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  setSessionId: (id) => set({ currentSessionId: id }),

  addActiveTool: (name, label) =>
    set((s) => ({
      activeTools: [...s.activeTools, { name, label }],
    })),

  removeActiveTool: (name) =>
    set((s) => ({
      activeTools: s.activeTools.filter((t) => t.name !== name),
    })),

  clearActiveTools: () => set({ activeTools: [] }),

  addToolCard: (name, label, data) => {
    const msg: ChatMessage = {
      id: String(Date.now() + Math.random()),
      role: "tool_card",
      content: "",
      time: timeStr(),
      toolName: name,
      toolLabel: label,
      toolData: data,
    };
    set((s) => {
      const msgs = [...s.messages];
      // Insert before the last assistant message (which is empty, waiting for text)
      const lastIdx = msgs.length - 1;
      if (lastIdx >= 0 && msgs[lastIdx].role === "assistant" && msgs[lastIdx].content === "") {
        msgs.splice(lastIdx, 0, msg);
      } else {
        msgs.push(msg);
      }
      return { messages: msgs };
    });
  },
}));
