"use client";

import { FileCheck, Clock, AlertCircle, CheckCircle, Globe } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { VisaData } from "@/lib/tools/parsers";

const STATUS_STYLES: Record<VisaData["statusColor"], { bg: string; text: string; border: string; icon: React.ElementType }> = {
  green: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200", icon: CheckCircle },
  blue: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", icon: Globe },
  orange: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200", icon: AlertCircle },
};

export default function VisaCard({ data }: { data: VisaData }) {
  const style = STATUS_STYLES[data.statusColor];

  return (
    <Card className="w-full border-l-[3px] border-l-violet-400 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-muted-foreground">{data.destination} 签证信息</p>
          <Badge variant="outline" className={`text-xs ${style.bg} ${style.text} ${style.border}`}>
            <style.icon className="w-3 h-3 mr-1" />
            {data.status}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
          <div className="p-3 bg-muted/30 rounded-lg">
            <p className="text-xs text-muted-foreground mb-0.5">签证类型</p>
            <p className="font-medium">{data.visaType}</p>
          </div>
          <div className="p-3 bg-muted/30 rounded-lg">
            <p className="text-xs text-muted-foreground mb-0.5">有效期</p>
            <p className="font-medium">{data.validity}</p>
          </div>
          <div className="p-3 bg-muted/30 rounded-lg">
            <p className="text-xs text-muted-foreground mb-0.5">办理时间</p>
            <p className="font-medium flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{data.processingTime}</p>
          </div>
          <div className="p-3 bg-muted/30 rounded-lg">
            <p className="text-xs text-muted-foreground mb-0.5">费用</p>
            <p className="font-medium">{data.fee}</p>
          </div>
        </div>

        {data.materials.length > 0 && (
          <div className="mb-4">
            <p className="text-sm font-medium flex items-center gap-1 mb-2">
              <FileCheck className="w-4 h-4 text-primary" />所需材料
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              {data.materials.map((m, i) => (
                <p key={i} className="text-sm text-muted-foreground flex items-start gap-1.5">
                  <span className="text-primary font-bold text-xs mt-0.5">{i + 1}.</span>
                  {m}
                </p>
              ))}
            </div>
          </div>
        )}

        {data.tips && (
          <div className="flex items-start gap-2 px-3 py-2.5 bg-accent/50 rounded-lg">
            <AlertCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
            <p className="text-sm text-muted-foreground">{data.tips}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
