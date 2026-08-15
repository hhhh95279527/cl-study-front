import { describe, it, expect } from "vitest";
import {
  weatherTool,
} from "@/lib/tools/weather.tool";
import {
  budgetTool,
} from "@/lib/tools/budget.tool";
import {
  attractionsTool,
} from "@/lib/tools/attractions.tool";
import {
  visaTool,
} from "@/lib/tools/visa.tool";
import {
  currencyTool,
} from "@/lib/tools/currency.tool";
import { toolParsers, type WeatherData, type BudgetData, type AttractionsData, type VisaData, type CurrencyData } from "@/lib/tools/parsers";

describe("tool parsers", () => {
  describe("weather parser", () => {
    it("extracts weather data from Tokyo output", async () => {
      const md = await weatherTool.invoke({ city: "东京" });
      const data = toolParsers.get_weather(md) as WeatherData | null;
      expect(data).not.toBeNull();
      expect(data!.city).toBe("东京");
      expect(data!.temp).toBe(22);
      expect(data!.feels).toBe(20);
      expect(data!.weatherDesc).toBe("晴");
      expect(data!.humidity).toBe(55);
      expect(data!.wind).toBe("东北风3级");
      expect(data!.clothingAdvice).toContain("适宜");
      expect(data!.isRainy).toBe(false);
    });

    it("detects rainy weather", async () => {
      const md = await weatherTool.invoke({ city: "广州" });
      const data = toolParsers.get_weather(md) as WeatherData | null;
      expect(data).not.toBeNull();
      expect(data!.isRainy).toBe(true);
      expect(data!.travelTip).toContain("雨伞");
    });

    it("returns fallback for unknown city", async () => {
      const md = await weatherTool.invoke({ city: "火星" });
      const data = toolParsers.get_weather(md) as WeatherData | null;
      expect(data).not.toBeNull();
      expect(data!.temp).toBe(22);
    });
  });

  describe("budget parser", () => {
    it("extracts 5-day Tokyo mid-range budget", async () => {
      const md = await budgetTool.invoke({
        destination: "东京", days: 5, people: 1, budget_level: "中等",
      });
      const data = toolParsers.calculate_budget(md) as BudgetData | null;
      expect(data).not.toBeNull();
      expect(data!.destination).toBe("东京");
      expect(data!.days).toBe(5);
      expect(data!.people).toBe(1);
      expect(data!.budgetLevel).toBe("中等");
      expect(data!.daily.accommodation).toBe(550);
      expect(data!.daily.food).toBe(250);
      expect(data!.totals.grandTotal).toBeGreaterThan(0);
      expect(data!.perPerson).toBeGreaterThan(0);
    });

    it("extracts budget with flight cost", async () => {
      const md = await budgetTool.invoke({
        destination: "东京", days: 3, include_flight: true,
      });
      const data = toolParsers.calculate_budget(md) as BudgetData | null;
      expect(data).not.toBeNull();
      expect(data!.flightCost).toBeDefined();
      expect(data!.flightCost!).toBeGreaterThan(0);
    });

    it("handles 2-person budget", async () => {
      const md = await budgetTool.invoke({
        destination: "曼谷", days: 3, people: 2, budget_level: "经济",
      });
      const data = toolParsers.calculate_budget(md) as BudgetData | null;
      expect(data).not.toBeNull();
      expect(data!.people).toBe(2);
      expect(data!.budgetLevel).toBe("经济");
    });
  });

  describe("attractions parser", () => {
    it("extracts Tokyo attractions", async () => {
      const md = await attractionsTool.invoke({ city: "东京", limit: 3 });
      const data = toolParsers.get_attractions(md) as AttractionsData | null;
      expect(data).not.toBeNull();
      expect(data!.city).toBe("东京");
      expect(data!.items.length).toBe(3);
      expect(data!.items[0].name).toBeTruthy();
      expect(data!.items[0].type).toBeTruthy();
      expect(data!.items[0].duration).toBeTruthy();
      expect(data!.items[0].ticket).toBeTruthy();
      expect(data!.items[0].tips).toBeTruthy();
    });
  });

  describe("visa parser", () => {
    it("extracts Japan visa info", async () => {
      const md = await visaTool.invoke({ destination: "日本" });
      const data = toolParsers.check_visa(md) as VisaData | null;
      expect(data).not.toBeNull();
      expect(data!.destination).toBe("日本");
      expect(data!.visaType).toContain("旅游");
      expect(data!.status).toContain("需要申请");
      expect(data!.statusColor).toBe("orange");
      expect(data!.materials.length).toBeGreaterThan(0);
    });

    it("extracts Thailand visa-free info", async () => {
      const md = await visaTool.invoke({ destination: "泰国" });
      const data = toolParsers.check_visa(md) as VisaData | null;
      expect(data).not.toBeNull();
      expect(data!.status).toContain("免签");
      expect(data!.statusColor).toBe("green");
    });

    it("returns null for unknown destination", async () => {
      const md = await visaTool.invoke({ destination: "火星" });
      const data = toolParsers.check_visa(md);
      expect(data).toBeNull();
    });
  });

  describe("currency parser", () => {
    it("extracts JPY to CNY conversion", async () => {
      const md = await currencyTool.invoke({ amount: 10000, from_currency: "日元" });
      const data = toolParsers.convert_currency(md) as CurrencyData | null;
      expect(data).not.toBeNull();
      expect(data!.amount).toBe(10000);
      expect(data!.fromCurrency).toBe("日元");
      expect(data!.result).toBe(480);
      expect(data!.rate).toBe(0.048);
    });

    it("extracts conversion with spending tip", async () => {
      const md = await currencyTool.invoke({ amount: 1000, from_currency: "美元" });
      const data = toolParsers.convert_currency(md) as CurrencyData | null;
      expect(data).not.toBeNull();
      expect(data!.fromCurrency).toBe("美元");
      expect(data!.result).toBe(7250);
      expect(data!.spendingTip).toBeTruthy();
    });

    it("returns null for unsupported currency", async () => {
      const md = await currencyTool.invoke({ amount: 100, from_currency: "XXX" });
      const data = toolParsers.convert_currency(md);
      expect(data).toBeNull();
    });
  });
});
