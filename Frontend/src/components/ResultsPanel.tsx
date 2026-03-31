import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { TrendingUp, AlertTriangle, ShieldCheck, Info, Lightbulb, FileDown, AlertCircle, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { EstimationResult, CurrencyCode } from "@/lib/costEngine";
import { formatCost, convertCost, CURRENCY_CONFIG } from "@/lib/costEngine";
import { generateReport } from "@/lib/reportGenerator";

interface ResultsPanelProps {
  result: EstimationResult;
  currency: CurrencyCode;
}

export function ResultsPanel({ result, currency }: ResultsPanelProps) {
  const riskLevel = result.riskScore < 0.3 ? "Low" : result.riskScore < 0.6 ? "Medium" : "High";
  const riskColor = result.riskScore < 0.3 ? "text-success" : result.riskScore < 0.6 ? "text-warning" : "text-destructive";
  const riskIcon = result.riskScore < 0.3 ? <ShieldCheck className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />;
  const sym = CURRENCY_CONFIG[currency].symbol;

  const convertedBreakdown = result.breakdown.map((b) => ({
    ...b,
    value: convertCost(b.value, currency),
  }));

  // Color map for breakdown cards
  const breakdownColors: Record<string, string> = {
    "Base Fiber Cost": "border-primary/40 bg-primary/5",
    "Infrastructure": "border-accent/40 bg-accent/5",
    "Labor": "border-warning/40 bg-warning/5",
    "Risk Adjustment": "border-destructive/40 bg-destructive/5",
  };
  const breakdownTextColors: Record<string, string> = {
    "Base Fiber Cost": "text-primary",
    "Infrastructure": "text-accent",
    "Labor": "text-warning",
    "Risk Adjustment": "text-destructive",
  };

  const totalConverted = convertCost(result.totalCost, currency);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      {/* Key Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 rounded-lg bg-card border border-border glow-primary">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="h-4 w-4 text-primary" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Total Cost</span>
          </div>
          {/* <p className="text-xl font-bold text-primary font-mono break-all overflow-hidden">
            {formatCost(result.totalCost, currency, 2)}
          </p> */}

<p
  className="text-xl font-bold text-primary font-mono truncate"
  title={formatCost(result.totalCost, currency, 2)}
>
  {formatCost(result.totalCost, currency, 2)}
</p>

        </div>

        <div className="p-3 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-1">
            <span className={riskColor}>{riskIcon}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Risk</span>
          </div>
          <p className={`text-xl font-bold font-mono ${riskColor}`}>
            {(result.riskScore * 100).toFixed(0)}%
          </p>
          <p className={`text-xs ${riskColor}`}>{riskLevel}</p>
        </div>

        <div className="p-3 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-1">
            <Info className="h-4 w-4 text-info" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Confidence</span>
          </div>
          <p className="text-xl font-bold font-mono text-info">
            {(result.confidence * 100).toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Cost Breakdown Cards */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-primary" /> Cost Breakdown
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {result.breakdown.map((b, i) => {
            const pct = result.totalCost > 0 ? ((b.value / result.totalCost) * 100).toFixed(1) : "0.0";
            return (
              <div
                key={i}
                className={`p-3 rounded-lg border transition-colors hover:shadow-md ${breakdownColors[b.label] || "border-border bg-card"}`}
              >
                <p className="text-xs text-muted-foreground mb-1 whitespace-nowrap">{b.label}</p>
                
                {/* <p className={`text-sm font-bold font-mono truncate whitespace-nowrap overflow-hidden text-ellipsis ${breakdownTextColors[b.label] || "text-foreground"}`}>
                  {formatCost(b.value, currency, 2)}
                </p> */}

                <p
  className={`text-sm font-bold font-mono truncate ${breakdownTextColors[b.label]}`}
  title={formatCost(b.value, currency, 2)}
>
  {formatCost(b.value, currency, 2)}
</p>
                <p className="text-xs text-muted-foreground mt-0.5">{pct}%</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Anomalies */}
      {result.anomalies.length > 0 && (
        <div className="p-3 rounded-lg bg-card border border-warning/30 space-y-2">
          <h3 className="text-xs font-semibold text-warning uppercase tracking-wider flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5" /> Anomalies Detected
          </h3>
          {result.anomalies.map((a, i) => (
            <div key={i} className={`text-xs p-2 rounded ${a.type === "critical" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"}`}>
              {a.type === "critical" ? "🔴" : "⚠️"} {a.message}
            </div>
          ))}
        </div>
      )}

      {/* Recommendations */}
      {result.recommendations.length > 0 && (
        <div className="p-3 rounded-lg bg-card border border-primary/30 space-y-2">
          <h3 className="text-xs font-semibold text-primary uppercase tracking-wider flex items-center gap-1.5">
            <Lightbulb className="h-3.5 w-3.5" /> Recommendations
          </h3>
          {result.recommendations.map((r, i) => (
            <div key={i} className="text-xs p-2 rounded bg-primary/5 text-foreground">
              <p>{r.suggestion}</p>
              <p className="text-primary font-mono mt-1">
                Save ~{formatCost(r.savings, currency, 0)} ({r.savingsPercent}%)
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wider">Cost Breakdown</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={convertedBreakdown} cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={3} dataKey="value" nameKey="label">
                {convertedBreakdown.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                // contentStyle={{ background: "hsl(220, 18%, 10%)", border: "1px solid hsl(220, 14%, 18%)", borderRadius: "8px", color: "hsl(210, 20%, 92%)" }}
                contentStyle={{
    background: "#0f172a", // dark black/blue
    border: "1px solid #1e293b",
    borderRadius: "8px",
    color: "#ffffff",
    boxShadow: "0 4px 12px rgba(0,0,0,0.4)"
  }}
  itemStyle={{ color: "#ffffff" }}
  labelStyle={{ color: "#ffffff" }}
  cursor={{ fill: "rgba(255,255,255,0.05)" }}
                formatter={(value: number) => [`${sym}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, ""]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1 mt-1">
            {result.breakdown.map((b, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="h-2 w-2 rounded-full" style={{ background: b.color }} />
                {b.label}
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wider">Cost Components</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={convertedBreakdown} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
              <XAxis type="number" tick={{ fill: "hsl(215, 12%, 52%)", fontSize: 10 }} tickFormatter={(v) => `${sym}${(v / 1000).toFixed(0)}k`} />
              <YAxis type="category" dataKey="label" tick={{ fill: "hsl(215, 12%, 52%)", fontSize: 10 }} width={80} />
              <Tooltip
                // contentStyle={{ background: "hsl(220, 18%, 10%)", border: "1px solid hsl(220, 14%, 18%)", borderRadius: "8px", color: "hsl(210, 20%, 92%)" }}
                contentStyle={{
    background: "#0f172a", // dark black/blue
    border: "1px solid #1e293b",
    borderRadius: "8px",
    color: "#ffffff",
    boxShadow: "0 4px 12px rgba(0,0,0,0.4)"
  }}
  itemStyle={{ color: "#ffffff" }}
  labelStyle={{ color: "#ffffff" }}
  cursor={{ fill: "rgba(255,255,255,0.05)" }}
                formatter={(value: number) => [`${sym}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, ""]}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {convertedBreakdown.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Explanation */}
      <div className="p-3 rounded-lg bg-card border border-border">
        <h3 className="text-xs font-semibold text-foreground mb-1.5 uppercase tracking-wider">AI Explanation</h3>
        <p className="text-xs text-muted-foreground leading-relaxed">{result.explanation}</p>
      </div>

      {/* PDF Export */}
      <Button
        variant="outline"
        className="w-full border-primary/30 text-primary hover:bg-primary/10"
        onClick={() => generateReport(result)}
      >
        <FileDown className="h-4 w-4 mr-2" /> Export PDF Report
      </Button>
    </motion.div>
  );
}
