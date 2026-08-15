import { describe, it, expect } from "vitest";
import { visaTool } from "@/lib/tools/visa.tool";

describe("visa tool", () => {
  it("returns visa info for Japan", async () => {
    const result = await visaTool.invoke({ destination: "日本" });
    expect(result).toContain("旅游签证");
    expect(result).toContain("有效护照");
    expect(result).toContain("5-10个工作日");
  });

  it("returns visa info for Thailand (visa-free)", async () => {
    const result = await visaTool.invoke({ destination: "泰国" });
    expect(result).toContain("免签");
    expect(result).toContain("中泰互免签证");
  });

  it("matches by partial city name", async () => {
    const result = await visaTool.invoke({ destination: "我想去东京" });
    expect(result).toContain("日本");
  });

  it("returns fallback for unknown country", async () => {
    const result = await visaTool.invoke({ destination: "火星" });
    expect(result).toContain("暂无");
    expect(result).toContain("大使馆");
  });

  it("returns Schengen info for France", async () => {
    const result = await visaTool.invoke({ destination: "巴黎" });
    expect(result).toContain("申根签证");
    expect(result).toContain("80欧元");
  });
});
