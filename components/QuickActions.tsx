"use client";

import { memo } from "react";
import { Badge } from "@/components/ui/badge";

const ACTIONS = [
  { label: "东京5天行程", text: "帮我规划一次东京5天旅行，喜欢文化和美食，预算中等" },
  { label: "巴厘岛攻略", text: "巴厘岛7天怎么玩？帮我查一下天气和签证要求" },
  { label: "巴黎旅行预算", text: "2个人去巴黎10天需要多少预算？包含机票" },
  { label: "日本签证", text: "我要去日本旅游，签证怎么办？需要哪些材料？" },
  { label: "泰国打包清单", text: "帮我生成一份去泰国7天的夏季打包清单" },
  { label: "日元换算", text: "1000人民币能换多少日元？在东京够花几天？" },
];

const QuickActions = memo(function QuickActions({
  onSelect,
}: {
  onSelect: (text: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2.5 px-6 py-4 border-b items-center">
      <span className="text-sm text-muted-foreground mr-2">快速提问：</span>
      {ACTIONS.map((a) => (
        <Badge
          key={a.label}
          variant="secondary"
          className="cursor-pointer px-3 py-1.5 text-xs font-normal rounded-full border bg-background hover:bg-accent hover:text-accent-foreground transition-colors"
          onClick={() => onSelect(a.text)}
        >
          {a.label}
        </Badge>
      ))}
    </div>
  );
});

export default QuickActions;
