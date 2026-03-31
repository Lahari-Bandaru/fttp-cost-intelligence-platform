import { useMemo } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { Activity, TrendingUp, Clock, BarChart3, Target, Zap } from "lucide-react";
import { PageLayout } from "@/components/PageLayout";
import { getHistory } from "@/lib/costEngine";

const TOOLTIP_STYLE = {
  background: "hsl(220, 18%, 10%)",
  border: "1px solid hsl(220, 14%, 18%)",
  borderRadius: "8px",
  color: "#ffffff",
  fontSize: "12px",
};

export default function KpiDashboard() {
  // const history = useMemo(() => getHistory(), []);
  const history = useMemo(() => {
  const data = getHistory();

  // ✅ FILTER INVALID RECORDS
  return data.filter(
    (h) =>
      h &&
      h.totalCost !== undefined &&
      h.input &&
      h.input.locationType
  );
}, []);

  const kpis = useMemo(() => {
    if (history.length === 0) return null;

    const costs = history.map((h) => h.totalCost || 0);
    const avgCost = costs.reduce((a, b) => a + b, 0) / costs.length;
    const avgConfidence = history.reduce((a, h) => a + (h.confidence || 0), 0) / history.length;
    const avgRisk = history.reduce((a, h) => a + (h.riskScore|| 0), 0) / history.length;
    const totalAnomalies = history.reduce((a, h) => a + (h.anomalies?.length || 0), 0);

    // Cost variance
    const variance = costs.reduce((sum, c) => sum + (c - avgCost) ** 2, 0) / costs.length;
    const costVariance = (Math.sqrt(variance) / avgCost) * 100;

    // Location distribution
    const locDist: Record<string, number> = {};
    history.forEach((h) => {
      // locDist[h.input.locationType] = (locDist[h.input.locationType] || 0) + 1;
      history.forEach((h) => {
  const loc = h.input?.locationType || "Unknown";
  locDist[loc] = (locDist[loc] || 0) + 1;
});
    });

    // Infra distribution
    const infraDist: Record<string, number> = {};
    history.forEach((h) => {
      // infraDist[h.input.infrastructure] = (infraDist[h.input.infrastructure] || 0) + 1;
      history.forEach((h) => {
  const infra = h.input?.infrastructure || "Unknown";
  infraDist[infra] = (infraDist[infra] || 0) + 1;
});
    });

    // Cost trend (last 10)
    const trend = history.slice(0, 10).reverse().map((h, i) => ({
      name: `#${i + 1}`,
      cost: Math.round(h.totalCost || 0),
      confidence: Math.round(h.confidence * 100),
    }));

    const pieColors = ["hsl(168, 80%, 50%)", "hsl(260, 60%, 60%)", "hsl(38, 92%, 55%)", "hsl(0, 72%, 55%)"];

    return {
      totalEstimations: history.length,
      avgCost,
      avgConfidence,
      avgRisk,
      costVariance,
      totalAnomalies,
      locationData: Object.entries(locDist).map(([name, value], i) => ({ name, value, color: pieColors[i % pieColors.length] })),
      infraData: Object.entries(infraDist).map(([name, value]) => ({ name, value })),
      trend,
    };
  }, [history]);

  if (!kpis) {
    return (
      <PageLayout>
      <div className="p-8 rounded-lg bg-card border border-border border-dashed text-center">
        <BarChart3 className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">No data yet. Run estimations to populate the KPI dashboard.</p>
      </div>
      </PageLayout>
    );
  }

  const metricCards = [
    { icon: Activity, label: "Total Estimations", value: kpis.totalEstimations.toString(), color: "text-primary" },
    { icon: TrendingUp, label: "Avg. Cost", value: `£${kpis.avgCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: "text-primary" },
    { icon: Target, label: "Avg. Confidence", value: `${(kpis.avgConfidence * 100).toFixed(1)}%`, color: "text-info" },
    { icon: Zap, label: "Cost Variance", value: `${kpis.costVariance.toFixed(1)}%`, color: "text-warning" },
    { icon: Clock, label: "Avg. Risk Score", value: `${(kpis.avgRisk * 100).toFixed(0)}%`, color: kpis.avgRisk < 0.3 ? "text-success" : "text-warning" },
    { icon: BarChart3, label: "Total Anomalies", value: kpis.totalAnomalies.toString(), color: kpis.totalAnomalies > 0 ? "text-destructive" : "text-primary" },
  ];

  return (
    <PageLayout>
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-xl font-bold text-foreground tracking-tight">KPI Dashboard</h2>
        <p className="text-sm text-muted-foreground">System performance metrics and analytics</p>
      </motion.div>

      {/* Metric Cards */}
      <div className="grid grid-cols-6 gap-3">
        {metricCards.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="p-3 rounded-lg bg-card border border-border text-center">
            <m.icon className={`h-5 w-5 ${m.color} mx-auto mb-1`} />
            <p className={`text-lg font-bold font-mono ${m.color}`}>{m.value}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{m.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-4">
        {/* Cost Trend */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="p-4 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wider">Cost Trend (Last 10)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={kpis.trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
              <XAxis dataKey="name" tick={{ fill: "hsl(215, 12%, 52%)", fontSize: 10 }} />
              <YAxis tick={{ fill: "hsl(215, 12%, 52%)", fontSize: 10 }} tickFormatter={(v) => `£${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => [`£${v.toLocaleString()}`, "Cost"]} />
              <Line type="monotone" dataKey="cost" stroke="hsl(168, 80%, 50%)" strokeWidth={2} dot={{ fill: "hsl(168, 80%, 50%)", r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Location Distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="p-4 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wider">Location Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={kpis.locationData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value" nameKey="name">
                {kpis.locationData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              {/* <Tooltip contentStyle={TOOLTIP_STYLE} /> */}
              <Tooltip
  contentStyle={TOOLTIP_STYLE}
  itemStyle={{ color: "#ffffff" }}
  labelStyle={{ color: "#ffffff" }}
/>
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-2">
            {kpis.locationData.map((d, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="h-2 w-2 rounded-full" style={{ background: d.color }} />
                {d.name}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Infrastructure Usage */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="p-4 rounded-lg bg-card border border-border">
        <h3 className="text-xs font-semibold text-foreground mb-3 uppercase tracking-wider">Infrastructure Type Usage</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={kpis.infraData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 14%, 18%)" />
            <XAxis dataKey="name" tick={{ fill: "hsl(215, 12%, 52%)", fontSize: 10 }} />
            <YAxis tick={{ fill: "hsl(215, 12%, 52%)", fontSize: 10 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Bar dataKey="value" fill="hsl(260, 60%, 60%)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
    </PageLayout>
  );
}
