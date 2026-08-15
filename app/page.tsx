"use client";

import SideBar from "@/components/SideBar";
import ChatWindow from "@/components/ChatWindow";

export default function HomePage() {
  return (
    <div className="flex h-screen overflow-hidden bg-[#f0f2f5]">
      <SideBar />
      <main className="flex-1 overflow-hidden p-8">
        <ChatWindow />
      </main>
    </div>
  );
}
