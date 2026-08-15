"use client";

import { MapPin, Clock, Ticket, Lightbulb } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AttractionsData } from "@/lib/tools/parsers";

export default function AttractionsCard({ data }: { data: AttractionsData }) {
  return (
    <Card className="w-full border-l-[3px] border-l-emerald-400 shadow-sm">
      <CardContent className="p-5">
        <p className="text-sm font-medium text-muted-foreground mb-3">
          <MapPin className="w-3.5 h-3.5 inline mr-1" />
          {data.city} · {data.count} 个精选景点
        </p>

        <div className="space-y-2">
          {data.items.map((a, i) => (
            <div key={i} className="flex gap-3 px-3 py-2.5 bg-muted/30 rounded-lg">
              <span className="text-sm font-bold text-primary w-5 flex-shrink-0">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold">{a.name}</span>
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{a.type}</Badge>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />{a.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <Ticket className="w-3 h-3" />{a.ticket}
                  </span>
                  <span className="flex items-center gap-1">
                    <Lightbulb className="w-3 h-3 text-amber-500" />
                    {a.tips}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
