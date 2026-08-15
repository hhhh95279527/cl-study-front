"use client";

import { Hotel, UtensilsCrossed, Bus, Landmark, Plane } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { BudgetData } from "@/lib/tools/parsers";

const CATEGORIES: { key: keyof BudgetData["daily"]; label: string; icon: React.ElementType; color: string }[] = [
  { key: "accommodation", label: "住宿", icon: Hotel, color: "text-amber-500" },
  { key: "food", label: "餐饮", icon: UtensilsCrossed, color: "text-orange-500" },
  { key: "transport", label: "交通", icon: Bus, color: "text-blue-500" },
  { key: "activities", label: "景点", icon: Landmark, color: "text-green-500" },
];

export default function BudgetCard({ data }: { data: BudgetData }) {
  const { destination, days, people, budgetLevel, daily, totals, flightCost, perPerson } = data;

  return (
    <Card className="w-full border-l-[3px] border-l-amber-400 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-sm font-medium text-muted-foreground">旅行预算</p>
            <p className="text-lg font-bold">{destination} · {days}天 · {people}人 · {budgetLevel}档</p>
          </div>
          <span className="text-2xl font-bold text-primary">¥{totals.grandTotal.toLocaleString()}</span>
        </div>

        {flightCost != null && (
          <div className="flex items-center gap-2 px-3 py-2 mb-4 bg-sky-50 rounded-lg text-sm">
            <Plane className="w-4 h-4 text-sky-500" />
            <span className="text-muted-foreground">往返机票</span>
            <span className="font-medium ml-auto">¥{flightCost.toLocaleString()}</span>
          </div>
        )}

        <div className="grid grid-cols-4 gap-3 mb-5">
          {CATEGORIES.map(({ key, label, icon: Icon, color }) => (
            <div key={key} className="text-center p-3 bg-muted/50 rounded-xl">
              <Icon className={`w-5 h-5 mx-auto mb-1 ${color}`} />
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="text-sm font-semibold">¥{daily[key].toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground">/天</p>
            </div>
          ))}
        </div>

        <div className="space-y-1.5 text-sm border-t pt-4">
          <Row label="基础花费" value={totals.base} />
          <Row label="购物纪念品" value={totals.shopping} />
          <Row label="杂费" value={totals.misc} />
          <Row label="应急备用" value={totals.emergency} accent />
          <div className="flex justify-between pt-2 font-bold text-base border-t">
            <span>人均</span>
            <span className="text-primary">¥{perPerson.toLocaleString()}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Row({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={accent ? "text-amber-600 font-medium" : ""}>¥{value.toLocaleString()}</span>
    </div>
  );
}
