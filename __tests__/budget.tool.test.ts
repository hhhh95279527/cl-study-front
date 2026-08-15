import { describe, it, expect } from "vitest";
import { budgetTool } from "@/lib/tools/budget.tool";

describe("budget tool", () => {
  it("calculates budget for Tokyo mid-range 5 days 1 person", async () => {
    const result = await budgetTool.invoke({
      destination: "东京",
      days: 5,
      people: 1,
      budget_level: "中等",
    });
    expect(result).toContain("东京");
    expect(result).toContain("5天");
    expect(result).toContain("中等");
    expect(result).toContain("¥"); // contains currency
  });

  it("calculates budget for 2 people", async () => {
    const result = await budgetTool.invoke({
      destination: "曼谷",
      days: 3,
      people: 2,
      budget_level: "经济",
    });
    expect(result).toContain("2人");
    expect(result).toContain("经济");
    expect(result).toContain("人均");
  });

  it("includes flight cost when requested", async () => {
    const result = await budgetTool.invoke({
      destination: "东京",
      days: 5,
      include_flight: true,
    });
    expect(result).toContain("机票");
    expect(result).toContain("往返");
  });

  it("uses default mid-range for unknown budget level", async () => {
    const result = await budgetTool.invoke({
      destination: "巴黎",
      days: 3,
      budget_level: "随便",
    });
    expect(result).toContain("中等");
  });

  it("returns fallback data for unknown city", async () => {
    const result = await budgetTool.invoke({
      destination: "未知城市",
      days: 3,
    });
    expect(result).toContain("未知城市");
    expect(result).toContain("¥");
  });
});
