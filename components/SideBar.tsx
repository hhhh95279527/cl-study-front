"use client";

import { usePathname, useRouter } from "next/navigation";
import { useChatStore } from "@/stores/chat";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const MENUS = [
  {
    key: "/",
    label: "旅行规划",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    ),
  },
  {
    key: "/history",
    label: "历史记录",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

function NavItem({
  active,
  collapsed,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  collapsed: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  const className = `flex items-center gap-3 w-full px-6 py-3.5 rounded-lg transition-colors text-sm cursor-pointer ${
    active
      ? "bg-sidebar-accent text-sidebar-accent-foreground"
      : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
  } ${collapsed ? "justify-center px-0" : ""}`;

  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger
          onClick={onClick}
          className={className}
        >
          {icon}
        </TooltipTrigger>
        <TooltipContent side="right">{label}</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <button onClick={onClick} className={className}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

export default function SideBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { messages, sidebarCollapsed, toggleSidebar, clearMessages } =
    useChatStore();

  const realMessages = messages.filter(
    (m) => m.role === "user" || m.role === "assistant"
  );
  const messageCount = realMessages.length;

  const handleClearAll = async () => {
    if (!confirm("确定清除所有对话历史吗？")) return;
    clearMessages();
    try {
      await api.clearHistory();
    } catch {
      // UI already cleared optimistically
    }
  };

  const handleLogout = async () => {
    if (!confirm("确定退出登录吗？")) return;
    clearMessages();
    try {
      await api.logout();
    } catch {
      // continue
    }
    router.push("/login");
  };

  return (
    <aside
      className={`flex-shrink-0 bg-sidebar text-sidebar-foreground flex flex-col transition-[width] duration-300 ease-in-out ${
        sidebarCollapsed ? "w-[72px]" : "w-[220px]"
      }`}
    >
      {/* Logo */}
      <div
        className={`flex items-center h-16 border-b border-sidebar-border ${
          sidebarCollapsed ? "justify-center px-0" : "px-5"
        }`}
      >
        <span
          className={`text-lg font-bold whitespace-nowrap transition-opacity ${
            sidebarCollapsed ? "opacity-0 w-0 overflow-hidden" : "opacity-100"
          }`}
        >
          旅途 Agent
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className={`text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent ${
            sidebarCollapsed ? "" : "ml-auto"
          }`}
          title={sidebarCollapsed ? "展开" : "折叠"}
        >
          {sidebarCollapsed ? (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          )}
        </Button>
      </div>

      {/* Stats */}
      {!sidebarCollapsed && (
        <div className="mx-4 mt-5 p-5 bg-sidebar-accent rounded-2xl text-center">
          <div className="text-2xl font-bold text-sidebar-primary">
            {messageCount}
          </div>
          <div className="text-xs text-sidebar-foreground/50 mt-1.5">
            本次消息数
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1.5">
        {MENUS.map((m) => (
          <NavItem
            key={m.key}
            active={pathname === m.key}
            collapsed={sidebarCollapsed}
            icon={m.icon}
            label={m.label}
            onClick={() => router.push(m.key)}
          />
        ))}
      </nav>

      <Separator className="bg-sidebar-border" />

      {/* Footer Actions */}
      {!sidebarCollapsed && (
        <div className="px-3 py-5 space-y-2.5">
          <Button
            variant="secondary"
            className="w-full bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
            onClick={handleClearAll}
          >
            清除历史
          </Button>
          <Button
            variant="ghost"
            className="w-full text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent"
            onClick={handleLogout}
          >
            退出登录
          </Button>
        </div>
      )}
    </aside>
  );
}
