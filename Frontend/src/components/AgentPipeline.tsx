import { motion, AnimatePresence } from "framer-motion";
import { Bot, CheckCircle2, Loader2, Brain, Shield, BarChart3, FileSearch, History, ArrowRight, Cpu } from "lucide-react";
import type { AgentLog } from "@/lib/costEngine";

const PIPELINE_STEPS = [
  { name: "Site Intelligence", icon: <Brain className="h-4 w-4" />, isModel: false },
  { name: "Cost Rule Engine", icon: <BarChart3 className="h-4 w-4" />, isModel: false },
  { name: "Risk Assessment", icon: <Shield className="h-4 w-4" />, isModel: false },
  { name: "Historical Learning", icon: <History className="h-4 w-4" />, isModel: false },
  { name: "Audit & Traceability", icon: <FileSearch className="h-4 w-4" />, isModel: false },
  { name: "ML Cost Prediction", icon: <Cpu className="h-4 w-4" />, isModel: true },
];

interface AgentPipelineProps {
  logs: AgentLog[];
}

export function AgentPipeline({ logs }: AgentPipelineProps) {
  if (logs.length === 0) return null;

  const logMap = new Map<string, AgentLog>();
  logs.forEach((l) => logMap.set(l.agent, l));

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <Bot className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Agent Pipeline</h3>
      </div>
      <div className="flex items-center gap-1 overflow-x-auto pb-2">
        <AnimatePresence>
          {PIPELINE_STEPS.map((step, i) => {
            const log = logMap.get(step.name);
            const isComplete = log?.status === "complete";
            const isProcessing = log?.status === "processing";

            return (
              <motion.div
                key={step.name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.08, duration: 0.25 }}
                className="flex items-center gap-1 flex-shrink-0"
              >
                <div
                  className={`flex flex-col items-center gap-1 p-2 rounded-md border min-w-[72px] ${
                    step.isModel
                      ? isComplete
                        ? "bg-accent/15 border-accent/40"
                        : "bg-muted/10 border-muted/30"
                      : isComplete
                        ? "bg-primary/10 border-primary/30"
                        : "bg-muted/10 border-muted/30"
                  }`}
                  title={log?.message || step.name}
                >
                  <div className={`p-1 rounded ${
                    step.isModel
                      ? isComplete ? "text-accent" : "text-muted-foreground"
                      : isComplete ? "text-primary" : "text-muted-foreground"
                  }`}>
                    {step.icon}
                  </div>
                  <span className="text-[9px] font-semibold text-foreground text-center leading-tight">
                    {step.name}
                  </span>
                  {step.isModel && (
                    <span className="text-[7px] uppercase tracking-wider text-accent font-bold">Model</span>
                  )}
                  {isProcessing ? (
                    <Loader2 className="h-3 w-3 animate-spin text-accent" />
                  ) : isComplete ? (
                    <CheckCircle2 className={`h-3 w-3 ${step.isModel ? "text-accent" : "text-primary"}`} />
                  ) : (
                    <div className="h-3 w-3" />
                  )}
                </div>
                {i < PIPELINE_STEPS.length - 1 && (
                  <ArrowRight className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
