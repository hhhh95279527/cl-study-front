"use client";

import WeatherCard from "./WeatherCard";
import BudgetCard from "./BudgetCard";
import AttractionsCard from "./AttractionsCard";
import VisaCard from "./VisaCard";
import CurrencyCard from "./CurrencyCard";

interface ToolCardRendererProps {
  name: string;
  data: Record<string, unknown>;
}

export default function ToolCardRenderer({ name, data }: ToolCardRendererProps) {
  switch (name) {
    case "get_weather":
      return <WeatherCard data={data as any} />;
    case "calculate_budget":
      return <BudgetCard data={data as any} />;
    case "get_attractions":
      return <AttractionsCard data={data as any} />;
    case "check_visa":
      return <VisaCard data={data as any} />;
    case "convert_currency":
      return <CurrencyCard data={data as any} />;
    default:
      return null;
  }
}
