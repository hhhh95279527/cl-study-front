// ---------- shared helpers ----------

function re1(pattern: RegExp, source: string, group = 1): string | undefined {
  return source.match(pattern)?.[group]?.trim();
}

function reNum(pattern: RegExp, source: string, group = 1): number | undefined {
  const v = re1(pattern, source, group);
  return v ? Number(v.replace(/[^0-9.]/g, "")) : undefined;
}

// ---------- weather ----------

export interface WeatherData {
  city: string;
  temp: number;
  feels: number;
  weatherDesc: string;
  humidity: number;
  wind: string;
  clothingAdvice: string;
  travelTip: string;
  isRainy: boolean;
}

function extractWeather(md: string): WeatherData | null {
  const city = re1(/\*\*(.+?)实时天气\*\*/, md);
  const temp = reNum(/温度：(\d+)°C/, md);
  const feels = reNum(/体感\s*(\d+)°C/, md);
  const weatherDesc = re1(/天气：(.+)/, md) || "";
  const humidity = reNum(/湿度：(\d+)%/, md);
  const wind = re1(/风力：(.+)/, md) || "";
  const clothingAdvice = re1(/\*\*穿衣建议：\*\*\s*(.+)/, md) || "";
  const travelTip = re1(/\*\*出行提示：\*\*\s*(.+)/, md) || "";

  if (!city || temp == null) return null;

  return {
    city, temp, feels: feels ?? temp, weatherDesc,
    humidity: humidity ?? 0, wind, clothingAdvice, travelTip,
    isRainy: weatherDesc.includes("雨") || travelTip.includes("雨伞"),
  };
}

// ---------- budget ----------

export interface BudgetData {
  destination: string;
  days: number;
  people: number;
  budgetLevel: string;
  daily: { accommodation: number; food: number; transport: number; activities: number };
  totals: { base: number; shopping: number; misc: number; emergency: number; grandTotal: number };
  flightCost?: number;
  perPerson: number;
}

function extractBudget(md: string): BudgetData | null {
  const header = re1(/\*\*(.+?)\s+(\d+)天预算（(.+?)档·(\d+)人）/, md);
  const dest = re1(/\*\*(.+?)\s+\d+天预算/, md);
  const days = reNum(/(\d+)天预算/, md);
  const people = reNum(/档·(\d+)人/, md) ?? 1;
  const budgetLevel = re1(/天预算（(.+?)档/, md) || "中等";

  if (!dest || days == null) return null;

  const acc = reNum(/住宿：¥([0-9,]+)\/晚/, md) ?? 0;
  const food = reNum(/餐饮：¥([0-9,]+)\/天/, md) ?? 0;
  const transport = reNum(/交通：¥([0-9,]+)\/天/, md) ?? 0;
  const activities = reNum(/景点：¥([0-9,]+)\/天/, md) ?? 0;

  const base = reNum(/基础花费：¥([0-9,]+)/, md) ?? 0;
  const shopping = reNum(/购物纪念品：¥([0-9,]+)/, md) ?? 0;
  const misc = reNum(/杂费：¥([0-9,]+)/, md) ?? 0;
  const emergency = reNum(/应急备用[^：]*：¥([0-9,]+)/, md) ?? 0;
  const grandTotal = reNum(/预计总花费：¥([0-9,]+)/, md) ?? 0;
  const perPerson = reNum(/人均\s*¥([0-9,]+)/, md) ?? 0;
  const flightCost = reNum(/往返估算[^：]*：¥([0-9,]+)/, md);

  return {
    destination: dest, days, people, budgetLevel,
    daily: { accommodation: acc, food, transport, activities },
    totals: { base, shopping, misc, emergency, grandTotal },
    flightCost, perPerson,
  };
}

// ---------- attractions ----------

export interface AttractionItem {
  name: string;
  type: string;
  duration: string;
  ticket: string;
  tips: string;
}

export interface AttractionsData {
  city: string;
  count: number;
  items: AttractionItem[];
}

function extractAttractions(md: string): AttractionsData | null {
  const city = re1(/\*\*(.+?)精选景点\*\*/, md);
  const count = reNum(/精选景点\*\*（(\d+)个）/, md);

  if (!city) return null;

  const items: AttractionItem[] = [];
  // Match each attraction block: **N. Name** [Type]\n  游览... | 门票...
  const blockRe = /\*\*(\d+)\.\s+(.+?)\*\*\s*\[(.+?)\]\s*\n\s+游览(.+?)\s*\|\s*门票(.+?)\s*\n\s+贴士：(.+)/g;
  let match;
  while ((match = blockRe.exec(md)) !== null) {
    items.push({
      name: match[2].trim(),
      type: match[3].trim(),
      duration: match[4].trim(),
      ticket: match[5].trim(),
      tips: match[6].trim(),
    });
  }

  if (items.length === 0) return null;
  return { city, count: count ?? items.length, items };
}

// ---------- visa ----------

export interface VisaData {
  destination: string;
  visaType: string;
  status: string;
  validity: string;
  processingTime: string;
  fee: string;
  materials: string[];
  tips: string;
  statusColor: "green" | "orange" | "blue";
}

const VISA_STATUS_COLORS: Record<string, VisaData["statusColor"]> = {
  "免签": "green",
  "落地签": "blue",
  "电子": "blue",
  "在线": "blue",
};

function extractVisa(md: string): VisaData | null {
  const destination = re1(/\*\*(.+?)签证信息\*\*/, md);
  if (!destination) return null;

  const visaType = re1(/\*\*签证类型：\*\*\s*(.+)/, md) || "";
  const status = re1(/\*\*签证状态：\*\*\s*(.+)/, md) || "";
  const validity = re1(/\*\*有效期：\*\*\s*(.+)/, md) || "";
  const processingTime = re1(/\*\*办理时间：\*\*\s*(.+)/, md) || "";
  const fee = re1(/\*\*签证费用：\*\*\s*(.+)/, md) || "";
  const tips = re1(/\*\*温馨提示：\*\*\s*(.+)/, md) || "";

  // Extract materials list
  const materials: string[] = [];
  const materialsRe = /\d+\.\s+(.+)/g;
  let m;
  while ((m = materialsRe.exec(md)) !== null) {
    materials.push(m[1].trim());
  }

  let statusColor: VisaData["statusColor"] = "orange";
  for (const [keyword, color] of Object.entries(VISA_STATUS_COLORS)) {
    if (status.includes(keyword)) { statusColor = color; break; }
  }

  return { destination, visaType, status, validity, processingTime, fee, materials, tips, statusColor };
}

// ---------- currency ----------

export interface CurrencyData {
  amount: number;
  fromCurrency: string;
  fromSymbol: string;
  toCurrency: string;
  result: number;
  rate: number;
  spendingTip?: string;
}

function extractCurrency(md: string): CurrencyData | null {
  const amount = reNum(/¥?([0-9,]+)\s*(?:人民币|CNY)?/, md);
  const result = reNum(/≈\s*\*\*¥([0-9,.]+)/, md);
  const rate = reNum(/≈\s*¥([0-9,.]+)\s*人民币/, md);
  const fromAmount = reNum(/([0-9,]+)\s*(?:日元|美元|欧元)/, md);
  const fromCurrency = re1(/(日元|美元|欧元|英镑|泰铢|印尼卢比|澳元|韩元|港币|新加坡元)/, md) || "";

  // Get the symbol from the first line
  const symbol = re1(/^([¥$€£฿A-Za-z]+)/, md.split("\n")[2] || "") || "";

  const spendingTip = re1(/\*\*消费参考：\*\*\s*(.+)/, md);

  // The rate line: （参考汇率：1 日元 ≈ ¥0.048 人民币）
  const rateFromRe = /参考汇率：1\s+(.+?)\s+≈\s*¥([0-9,.]+)/;
  const rateMatch = md.match(rateFromRe);
  const parsedRate = rateMatch ? Number(rateMatch[2].replace(/,/g, "")) : null;
  const parsedFromCurrency = rateMatch ? rateMatch[1].trim() : fromCurrency;

  if (result == null || parsedRate == null || !fromAmount) return null;

  return {
    amount: fromAmount,
    fromCurrency: parsedFromCurrency,
    fromSymbol: symbol,
    toCurrency: "CNY",
    result,
    rate: parsedRate,
    spendingTip,
  };
}

// ---------- dispatch ----------

export type ToolParserFn = (md: string) => Record<string, unknown> | null;

export const toolParsers: Record<string, ToolParserFn> = {
  get_weather: extractWeather as ToolParserFn,
  calculate_budget: extractBudget as ToolParserFn,
  get_attractions: extractAttractions as ToolParserFn,
  check_visa: extractVisa as ToolParserFn,
  convert_currency: extractCurrency as ToolParserFn,
};
