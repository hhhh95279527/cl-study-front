import { describe, it, expect } from "vitest";
import { weatherTool } from "@/lib/tools/weather.tool";

describe("weather tool", () => {
  it("returns weather for Tokyo from mock data", async () => {
    const result = await weatherTool.invoke({ city: "东京" });
    expect(result).toContain("东京");
    expect(result).toContain("22°C");
    expect(result).toContain("穿衣建议");
  });

  it("returns weather for Bangkok", async () => {
    const result = await weatherTool.invoke({ city: "曼谷" });
    expect(result).toContain("33°C");
    expect(result).toContain("炎热");
  });

  it("matches by partial city name", async () => {
    const result = await weatherTool.invoke({ city: "我想去东京玩" });
    expect(result).toContain("东京");
    expect(result).toContain("22°C");
  });

  it("returns fallback data for unknown city", async () => {
    const result = await weatherTool.invoke({ city: "火星基地" });
    expect(result).toContain("22°C");
    expect(result).toContain("穿衣建议");
  });

  it("gives rain advice for rainy cities", async () => {
    const result = await weatherTool.invoke({ city: "广州" });
    expect(result).toContain("雷阵雨");
    expect(result).toContain("雨伞");
  });
});
