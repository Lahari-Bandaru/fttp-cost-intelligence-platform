import { useState } from "react";
import { motion } from "framer-motion";
import { GitCompare, Plus, Trash2, Play, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { PageLayout } from "@/components/PageLayout";
import { estimateCost, type EstimationResult, type SiteInput } from "@/lib/costEngine";

interface Scenario {
  id: string;
  name: string;
  input: SiteInput;
  result: EstimationResult | null;
  isRunning: boolean;
}

const DEFAULT_INPUT: SiteInput = {
  locationType: "urban",
  distance: 5,
  terrain: "flat",
  infrastructure: "underground",
  latitude: 51.505,
  longitude: -0.09,
};

function createScenario(name: string, overrides: Partial<SiteInput> = {}): Scenario {
  return {
    id: crypto.randomUUID(),
    name,
    input: { ...DEFAULT_INPUT, ...overrides },
    result: null,
    isRunning: false,
  };
}

export default function ScenarioComparison() {
  const [scenarios, setScenarios] = useState<Scenario[]>([
    createScenario("Scenario A", { infrastructure: "aerial" }),
    createScenario("Scenario B", { infrastructure: "underground" }),
  ]);

  const updateScenario = (id: string, patch: Partial<Scenario>) =>
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const updateInput = (id: string, field: keyof SiteInput, value: string | number) =>
    setScenarios((prev) =>
      prev.map((s) => (s.id === id ? { ...s, input: { ...s.input, [field]: value }, result: null } : s))
    );

  const addScenario = () => {
    if (scenarios.length >= 4) return;
    setScenarios((prev) => [...prev, createScenario(`Scenario ${String.fromCharCode(65 + prev.length)}`)]);
  };

  const removeScenario = (id: string) => {
    if (scenarios.length <= 2) return;
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  };

  const runAll = async () => {
    for (const s of scenarios) {
      updateScenario(s.id, { isRunning: true, result: null });
      try {
        const result = await estimateCost(s.input, () => {});
        updateScenario(s.id, { result, isRunning: false });
      } catch {
        updateScenario(s.id, { isRunning: false });
      }
    }
  };

  // const allHaveResults = scenarios.every((s) => s.result);
  const allHaveResults = scenarios.every(
  (s) => s.result && s.result.totalCost && s.result.breakdown
);
  const minCost = allHaveResults ? Math.min(...scenarios.map((s) => s.result!.totalCost)) : 0;

  return (
    <PageLayout>
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground tracking-tight">Scenario Comparison</h2>
          <p className="text-sm text-muted-foreground">What-if analysis — compare deployment strategies side-by-side</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={addScenario} disabled={scenarios.length >= 4}>
            <Plus className="h-4 w-4 mr-1" /> Add Scenario
          </Button>
          <Button size="sm" onClick={runAll} disabled={scenarios.some((s) => s.isRunning)}>
            <Play className="h-4 w-4 mr-1" /> Run All
          </Button>
        </div>
      </motion.div>

      {/* Scenario Inputs */}
      <div className={`grid gap-4`} style={{ gridTemplateColumns: `repeat(${scenarios.length}, 1fr)` }}>
        {scenarios.map((s, i) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-4 rounded-lg bg-card border border-border space-y-3"
          >
            <div className="flex items-center justify-between">
              <Input
                value={s.name}
                onChange={(e) => updateScenario(s.id, { name: e.target.value })}
                className="h-7 text-sm font-semibold w-32 bg-transparent border-none p-0"
              />
              {scenarios.length > 2 && (
                <button onClick={() => removeScenario(s.id)} className="text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Location</label>
              <Select value={s.input.locationType} onValueChange={(v) => updateInput(s.id, "locationType", v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="urban">Urban</SelectItem>
                  <SelectItem value="suburban">Suburban</SelectItem>
                  <SelectItem value="rural">Rural</SelectItem>
                  <SelectItem value="industrial">Industrial</SelectItem>
                </SelectContent>
              </Select>

              <label className="text-xs text-muted-foreground">Terrain</label>
              <Select value={s.input.terrain} onValueChange={(v) => updateInput(s.id, "terrain", v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="flat">Flat</SelectItem>
                  <SelectItem value="hilly">Hilly</SelectItem>
                  <SelectItem value="rocky">Rocky</SelectItem>
                  <SelectItem value="marshy">Marshy</SelectItem>
                </SelectContent>
              </Select>

              <label className="text-xs text-muted-foreground">Infrastructure</label>
              <Select value={s.input.infrastructure} onValueChange={(v) => updateInput(s.id, "infrastructure", v)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="underground">Underground</SelectItem>
                  <SelectItem value="aerial">Aerial</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                  <SelectItem value="existing_duct">Existing Duct</SelectItem>
                </SelectContent>
              </Select>

              <label className="text-xs text-muted-foreground">Distance (km)</label>
              <Input
                type="number"
                value={s.input.distance}
                onChange={(e) => updateInput(s.id, "distance", parseFloat(e.target.value) || 1)}
                className="h-8 text-xs"
                min={0.1}
                step={0.5}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Results Comparison */}
      {allHaveResults && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Comparison Results</h3>
          <div className={`grid gap-4`} style={{ gridTemplateColumns: `repeat(${scenarios.length}, 1fr)` }}>
            {scenarios.map((s) => {
              const diff = ((s.result!.totalCost - minCost) / minCost) * 100;
              const isCheapest = s.result!.totalCost === minCost;
              return (
                <div key={s.id} className={`p-4 rounded-lg border ${isCheapest ? "bg-primary/5 border-primary/30" : "bg-card border-border"}`}>
                  <p className="text-xs text-muted-foreground mb-1">{s.name}</p>
                  <p className="text-xl font-bold font-mono text-foreground">
                    £{s.result!.totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </p>
                  <div className="flex items-center gap-1 mt-1">
                    {isCheapest ? (
                      <span className="text-xs text-primary flex items-center gap-1"><TrendingDown className="h-3 w-3" /> Cheapest</span>
                    ) : (
                      <span className="text-xs text-destructive flex items-center gap-1"><TrendingUp className="h-3 w-3" /> +{diff.toFixed(1)}%</span>
                    )}
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                    <div className="flex justify-between"><span>Risk</span><span className="font-mono">{(s.result!.riskScore * 100).toFixed(0)}%</span></div>
                    <div className="flex justify-between"><span>Confidence</span><span className="font-mono">{(s.result!.confidence * 100).toFixed(1)}%</span></div>
                    <div className="flex justify-between"><span>Anomalies</span><span className="font-mono">{s.result!.anomalies.length}</span></div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Breakdown comparison */}
          <div className="rounded-lg bg-card border border-border overflow-hidden">
            <div className="p-3 border-b border-border">
              <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">Cost Component Breakdown</h4>
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left p-2 text-muted-foreground font-medium">Component</th>
                  {scenarios.map((s) => (
                    <th key={s.id} className="text-right p-2 text-muted-foreground font-medium">{s.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {scenarios[0].result?.breakdown?.map((comp, ci) => (
                  <tr key={ci} className="border-b border-border/50">
                    <td className="p-2 text-foreground flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full" style={{ background: comp.color }} />
                      {comp.label}
                    </td>
                    {scenarios.map((s) => (
                      <td key={s.id} className="p-2 text-right font-mono text-foreground">
                        £{s.result!.breakdown[ci]?.value.toLocaleString(undefined, { maximumFractionDigits: 0 }) || "—"}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="bg-muted/20 font-semibold">
                  <td className="p-2 text-foreground">Total</td>
                  {scenarios.map((s) => (
                    <td key={s.id} className="p-2 text-right font-mono text-primary">
                      £{s.result!.totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
    </PageLayout>
  );
}
