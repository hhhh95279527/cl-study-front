import { describe, it } from "vitest";
import {
  signAccessToken,
  verifyAccessToken,
} from "@/lib/jwt";
import { hashPassword, verifyPassword } from "@/lib/password";
import { weatherTool } from "@/lib/tools/weather.tool";
import { visaTool } from "@/lib/tools/visa.tool";
import { budgetTool } from "@/lib/tools/budget.tool";
import { toolParsers } from "@/lib/tools/parsers";

const ITERATIONS = 1000;

function measure(label: string, fn: () => void | Promise<void>, iterations = ITERATIONS) {
  const start = performance.now();
  const results: number[] = [];
  for (let i = 0; i < iterations; i++) {
    const s = performance.now();
    fn();
    results.push(performance.now() - s);
  }
  const total = performance.now() - start;
  const avg = total / iterations;
  const min = Math.min(...results);
  const max = Math.max(...results);
  const p95 = results.sort((a, b) => a - b)[Math.floor(iterations * 0.95)];
  console.log(
    `[${label}] avg: ${avg.toFixed(3)}ms | min: ${min.toFixed(3)}ms | max: ${max.toFixed(3)}ms | p95: ${p95.toFixed(3)}ms | (${iterations} runs)`,
  );
  return { avg, min, max, p95 };
}

async function measureAsync(label: string, fn: () => Promise<void>, iterations = ITERATIONS) {
  const start = performance.now();
  const results: number[] = [];
  for (let i = 0; i < iterations; i++) {
    const s = performance.now();
    await fn();
    results.push(performance.now() - s);
  }
  const total = performance.now() - start;
  const avg = total / iterations;
  const min = Math.min(...results);
  const max = Math.max(...results);
  const p95 = results.sort((a, b) => a - b)[Math.floor(iterations * 0.95)];
  console.log(
    `[${label}] avg: ${avg.toFixed(3)}ms | min: ${min.toFixed(3)}ms | max: ${max.toFixed(3)}ms | p95: ${p95.toFixed(3)}ms | (${iterations} runs)`,
  );
  return { avg, min, max, p95 };
}

describe("benchmarks", () => {
  it("JWT sign + verify (1000 runs)", () => {
    const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "fallback-access-secret";
    const payload = { sub: "user-1", email: "test@test.com", type: "access" };
    const token = signAccessToken(payload as any);
    measure("JWT verify", () => {
      verifyAccessToken(token);
    });
  });

  it("bcrypt hash + verify (cost=12)", async () => {
    const password = "BenchmarkPassword1";
    const hash = await hashPassword(password);
    await measureAsync("bcrypt verify (cost=12)", async () => {
      await verifyPassword(password, hash);
    }, 20);

    // bcrypt hash is very slow at cost=12, single run is enough
    console.log("[bcrypt hash (cost=12)] single run: measuring...");
    const s = performance.now();
    await hashPassword("test123");
    console.log(`[bcrypt hash (cost=12)] ${(performance.now() - s).toFixed(0)}ms (single run)`);
  }, 30000);

  it("tool local data lookup (1000 runs)", async () => {
    // Weather tool with cached local data
    await measureAsync("weather tool (local)", async () => {
      await weatherTool.invoke({ city: "东京" });
    }, 200);

    // Budget tool
    await measureAsync("budget tool (local)", async () => {
      await budgetTool.invoke({ destination: "东京", days: 5 });
    }, 200);

    // Visa tool
    await measureAsync("visa tool (local)", async () => {
      await visaTool.invoke({ destination: "日本" });
    }, 200);
  });

  it("markdown parser speed (1000 runs)", () => {
    const weatherMd = "**东京实时天气**\n\n温度：22°C（体感 20°C）\n天气：晴\n湿度：55%\n风力：东北风3级\n\n**穿衣建议：** 气温适宜，长袖加薄外套，早晚偏凉\n**出行提示：** 天气适合出行\n\n> 数据仅供参考，出发前请查看最新天气预报";
    const parser = toolParsers.get_weather!;
    measure("weather parser", () => {
      parser(weatherMd);
    });
  });

  it("store state update (1000 runs)", () => {
    // Measure a minimal Zustand-style state update
    const data = Array.from({ length: 20 }, (_, i) => ({
      id: String(i),
      role: "assistant" as const,
      content: `Test message ${i}`,
      time: "12:00",
    }));
    measure("zustand-like state update (20 messages)", () => {
      const copy = [...data];
      copy[copy.length - 1] = { ...copy[copy.length - 1], content: copy[copy.length - 1].content + "x" };
    }, 5000);
  });
});
