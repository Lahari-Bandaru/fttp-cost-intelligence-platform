import { useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { Network } from "lucide-react";
import { SiteInputForm } from "@/components/SiteInputForm";
import { MapSelector } from "@/components/MapSelector";
import { AgentPipeline } from "@/components/AgentPipeline";
import { ResultsPanel } from "@/components/ResultsPanel";
import { HistoryPanel } from "@/components/HistoryPanel";
import { AppHeader } from "@/components/AppHeader";
import { estimateCost, haversineDistance, type AgentLog, type EstimationResult, type CurrencyCode } from "@/lib/costEngine";

const Index = () => {
  const [startCoords, setStartCoords] = useState({ lat: 51.505, lng: -0.09 });
  const [endCoords, setEndCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [activeMarker, setActiveMarker] = useState<"start" | "end">("start");
  const [isLoading, setIsLoading] = useState(false);
  const [agentLogs, setAgentLogs] = useState<AgentLog[]>([]);
  const [result, setResult] = useState<EstimationResult | null>(null);
  const [historyKey, setHistoryKey] = useState(0);
  const [currency, setCurrency] = useState<CurrencyCode>("GBP");

  const autoDistance = useMemo(() => {
    if (!endCoords) return null;
    return haversineDistance(startCoords.lat, startCoords.lng, endCoords.lat, endCoords.lng);
  }, [startCoords, endCoords]);

  const handleEstimate = useCallback(async (input: Parameters<typeof estimateCost>[0]) => {
    setIsLoading(true);
    setAgentLogs([]);
    setResult(null);

    try {
      const estimation = await estimateCost(input, (log) => {
        setAgentLogs((prev) => [...prev, log]);
      });
      setResult(estimation);
      setHistoryKey((k) => k + 1);
    } catch (err) {
      console.error("Estimation failed:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-background grid-bg">
      <AppHeader currency={currency} onCurrencyChange={setCurrency} />

      <main className="max-w-[1600px] mx-auto p-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Left: Input Form + History */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="col-span-3 space-y-4"
          >
            <div className="p-5 rounded-lg bg-card border border-border">
              <SiteInputForm
                onSubmit={handleEstimate}
                isLoading={isLoading}
                startCoords={startCoords}
                endCoords={endCoords}
                autoDistance={autoDistance}
                activeMarker={activeMarker}
                onActiveMarkerChange={setActiveMarker}
              />
            </div>

            <HistoryPanel
              onSelect={(h) => setResult(h)}
              refreshKey={historyKey}
              currency={currency}
            />
          </motion.div>

          {/* Center: Map + Agent Pipeline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="col-span-5 space-y-4"
          >
            <div className="p-4 rounded-lg bg-card border border-border">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">Site Location</h2>
                <span className="text-xs text-muted-foreground font-mono">
                  {activeMarker === "start" ? "Placing: Start Node" : "Placing: End Node"}
                  {autoDistance != null && ` · ${autoDistance.toFixed(2)} km`}
                </span>
              </div>
              <div className="h-[360px]">
                <MapSelector
                  startCoords={startCoords}
                  endCoords={endCoords}
                  activeMarker={activeMarker}
                  onSelectStart={setStartCoords}
                  onSelectEnd={setEndCoords}
                />
              </div>
            </div>

            {agentLogs.length > 0 && (
              <div className="p-4 rounded-lg bg-card border border-border">
                <AgentPipeline logs={agentLogs} />
              </div>
            )}
          </motion.div>

          {/* Right: Results */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="col-span-4"
          >
            {result ? (
              <ResultsPanel result={result} currency={currency} />
            ) : (
              <div className="h-full flex items-center justify-center p-8 rounded-lg bg-card border border-border border-dashed">
                <div className="text-center space-y-3">
                  <div className="h-16 w-16 rounded-xl bg-muted flex items-center justify-center mx-auto">
                    <Network className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">Configure site parameters and run estimation</p>
                  <p className="text-xs text-muted-foreground/60">AI agents will process your request</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default Index;
