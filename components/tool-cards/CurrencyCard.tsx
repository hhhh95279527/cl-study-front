"use client";

import { ArrowLeftRight, Banknote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { CurrencyData } from "@/lib/tools/parsers";

export default function CurrencyCard({ data }: { data: CurrencyData }) {
  return (
    <Card className="w-full border-l-[3px] border-l-indigo-400 shadow-sm">
      <CardContent className="p-5">
        <p className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-1">
          <ArrowLeftRight className="w-3.5 h-3.5" />汇率换算
        </p>

        <div className="text-center mb-4">
          <p className="text-sm text-muted-foreground">
            {data.fromSymbol}{data.amount.toLocaleString()} {data.fromCurrency}
          </p>
          <p className="text-3xl font-bold text-foreground my-2">
            ¥{data.result.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-muted-foreground">
            1 {data.fromCurrency} ≈ ¥{data.rate} 人民币
          </p>
        </div>

        {data.spendingTip && (
          <div className="flex items-start gap-2 px-3 py-2.5 bg-accent/50 rounded-lg">
            <Banknote className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-sm text-muted-foreground">{data.spendingTip}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
