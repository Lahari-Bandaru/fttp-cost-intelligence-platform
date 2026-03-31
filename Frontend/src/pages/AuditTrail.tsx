import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileSearch, ChevronDown, ChevronRight, Brain, Shield, BarChart3, History, Clock, Cpu, Bot } from "lucide-react";
import { PageLayout } from "@/components/PageLayout";
import { getHistory, type EstimationResult, type AgentLog } from "@/lib/costEngine";

const AGENT_ICONS: Record<string, React.ReactNode> = {
  "Site Intelligence": <Brain className="h-4 w-4" />,
  "Cost Rule Engine": <BarChart3 className="h-4 w-4" />,
  "Risk Assessment": <Shield className="h-4 w-4" />,
  "Historical Learning": <History className="h-4 w-4" />,
  "Audit & Traceability": <FileSearch className="h-4 w-4" />,
  "ML Cost Prediction": <Cpu className="h-4 w-4" />,
};

export default function AuditTrail() {
  const history = useMemo(() => getHistory(), []);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  return (
    <PageLayout>
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-xl font-bold text-foreground tracking-tight">Audit Trail</h2>
        <p className="text-sm text-muted-foreground">Full agent decision traceability for every estimation</p>
      </motion.div>

      {history.length === 0 ? (
        <div className="p-8 rounded-lg bg-card border border-border border-dashed text-center">
          <FileSearch className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No estimation history yet. Run an estimation to see the audit trail.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="rounded-lg bg-card border border-border overflow-hidden"
            >
              {/* Header */}
              <button
                onClick={() => setExpandedId(expandedId === idx ? null : idx)}
                className="w-full flex items-center justify-between p-4 hover:bg-muted/20 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-primary/10">
                    <FileSearch className="h-4 w-4 text-primary" />
                  </div>
                  <div>

                    <p className="text-sm font-semibold text-foreground">
  {item.input?.locationType || "N/A"} · 
  {item.input?.terrain || "N/A"} · 
  {item.input?.infrastructure || "N/A"}
</p>

<p className="text-xs text-muted-foreground flex items-center gap-1">
  <Clock className="h-3 w-3" />
  {item.timestamp ? new Date(item.timestamp).toLocaleString() : "N/A"} · 
  {item.input?.distance ? item.input.distance.toFixed(1) : "0"} km
</p>



                    {/* <p className="text-sm font-semibold text-foreground">
                      {item.input.locationType} · {item.input.terrain} · {item.input.infrastructure}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(item.timestamp).toLocaleString()} · {item.input.distance.toFixed(1)} km
                    </p> */}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold font-mono text-primary">
                    £{item.totalCost ? item.totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 }) : "0"}
                    {/* £{item.totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })} */}
                  </span>
                  {expandedId === idx ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                </div>
              </button>

              {/* Expanded Audit Detail */}
              <AnimatePresence>
                {expandedId === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 pt-0 space-y-4">
                      {/* Agent Steps */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider">Agent Decision Steps</h4>
                        <div className="relative">
                          {/* Timeline line */}
                          <div className="absolute left-[19px] top-4 bottom-4 w-px bg-border" />
                          {!item.agentLogs && (
  <p className="text-xs text-muted-foreground">
    No agent logs available (backend integration active)
  </p>
)}
                          {item.agentLogs?.map((log, li) => (
                            <div key={li} className="relative flex items-start gap-3 py-2">
                              <div className={`relative z-10 p-1.5 rounded-md ${log.status === "complete" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                                {AGENT_ICONS[log.agent] || <Bot className="h-4 w-4" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-semibold text-foreground">{log.agent}</span>
                                  <span className="text-[10px] text-muted-foreground font-mono">
                                    {new Date(log.timestamp).toLocaleTimeString()}
                                  </span>
                                </div>
                                <p className="text-xs text-muted-foreground font-mono mt-0.5 leading-relaxed">{log.message}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Summary Metrics */}
                      <div className="grid grid-cols-4 gap-3">
                        <div className="p-2 rounded bg-muted/30 text-center">
                          <p className="text-[10px] text-muted-foreground uppercase">Risk</p>
                          <p className="text-sm font-bold font-mono text-foreground">{(item.riskScore * 100).toFixed(0)}%</p>
                        </div>
                        <div className="p-2 rounded bg-muted/30 text-center">
                          <p className="text-[10px] text-muted-foreground uppercase">Confidence</p>
                          <p className="text-sm font-bold font-mono text-foreground">{(item.confidence * 100).toFixed(1)}%</p>
                        </div>
                        <div className="p-2 rounded bg-muted/30 text-center">
                          <p className="text-[10px] text-muted-foreground uppercase">Anomalies</p>
                          <p className="text-sm font-bold font-mono text-foreground">{item.anomalies.length}</p>
                        </div>
                        <div className="p-2 rounded bg-muted/30 text-center">
                          <p className="text-[10px] text-muted-foreground uppercase">Suggestions</p>
                          <p className="text-sm font-bold font-mono text-foreground">{item.recommendations.length}</p>
                        </div>
                      </div>

                      {/* AI Explanation */}
                      <div className="p-3 rounded bg-muted/20 border border-border">
                        <h4 className="text-xs font-semibold text-foreground mb-1 uppercase tracking-wider">AI Explanation</h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">{item.explanation}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
    </PageLayout>
  );
}
