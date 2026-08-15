"use client";

import { Cloud, Wind, Droplets, Thermometer } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { WeatherData } from "@/lib/tools/parsers";

export default function WeatherCard({ data }: { data: WeatherData }) {
  return (
    <Card className="w-full border-l-[3px] border-l-sky-400 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{data.city} 实时天气</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-4xl font-bold text-foreground">{data.temp}°</span>
              <span className="text-sm text-muted-foreground">体感 {data.feels}°C</span>
            </div>
          </div>
          <Badge variant={data.isRainy ? "outline" : "secondary"} className={data.isRainy ? "border-blue-200 text-blue-600 bg-blue-50" : ""}>
            {data.weatherDesc}
          </Badge>
        </div>

        <div className="flex gap-4 mb-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1"><Droplets className="w-3.5 h-3.5" />{data.humidity}%</span>
          <span className="flex items-center gap-1"><Wind className="w-3.5 h-3.5" />{data.wind}</span>
          <span className="flex items-center gap-1"><Thermometer className="w-3.5 h-3.5" />体感 {data.feels}°C</span>
        </div>

        <div className="space-y-2">
          <div className="flex items-start gap-2 px-3 py-2.5 bg-accent/50 rounded-lg">
            <Cloud className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium">穿衣建议</p>
              <p className="text-sm text-muted-foreground">{data.clothingAdvice}</p>
            </div>
          </div>
          <div className="flex items-start gap-2 px-3 py-2.5 bg-accent/50 rounded-lg">
            <span className="w-4 h-4 mt-0.5 flex-shrink-0 text-base leading-none">&#x1F6D0;</span>
            <div>
              <p className="text-sm font-medium">出行提示</p>
              <p className="text-sm text-muted-foreground">{data.travelTip}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
