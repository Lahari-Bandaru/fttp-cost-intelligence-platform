import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Zap, Brain, GitCompare, History, MapPin, Shield, TrendingUp, BarChart3 } from "lucide-react";
import { PageLayout } from "@/components/PageLayout";

const COMPARISON_DATA = [
  { feature: "Manual Excel-based costing", traditional: true, proposed: false },
  { feature: "Full Automation", traditional: false, proposed: true },
  { feature: "AI-based Prediction", traditional: false, proposed: true },
  { feature: "Explainable Output (XAI)", traditional: false, proposed: true },
  { feature: "Scenario Simulation", traditional: false, proposed: true },
  { feature: "Historical Learning", traditional: false, proposed: true },
  { feature: "Geo-Spatial Integration", traditional: false, proposed: true },
  { feature: "Audit & Traceability", traditional: false, proposed: true },
  { feature: "Anomaly Detection", traditional: false, proposed: true },
  { feature: "Smart Recommendations", traditional: false, proposed: true },
];

const DIFFERENTIATORS = [
  { icon: Brain, title: "Multi-Agent Intelligence", desc: "8 specialized AI agents collaborate to deliver accurate, explainable cost estimations." },
  { icon: Zap, title: "Explainable AI (XAI)", desc: "Every prediction is accompanied by a human-readable explanation and full audit trail." },
  { icon: GitCompare, title: "Scenario Analysis", desc: "Compare deployment strategies side-by-side with percentage cost differences." },
  { icon: History, title: "Historical Learning", desc: "System learns from past estimations to improve accuracy and detect anomalies." },
  { icon: MapPin, title: "Geo-Spatial Intelligence", desc: "Interactive map-based input with automatic distance calculation between nodes." },
  { icon: Shield, title: "Enterprise-Ready Architecture", desc: "Modular, scalable design with full audit logging and traceability." },
];

const BENEFITS = [
  { icon: TrendingUp, metric: "50–60%", label: "Reduction in estimation time" },
  { icon: BarChart3, metric: "25–30%", label: "Improvement in prediction accuracy" },
  { icon: Zap, metric: "Faster", label: "Time-to-Market for FTTP deployment" },
  { icon: Shield, metric: "100%", label: "Audit trail coverage" },
];

export default function CompetitiveAdvantage() {
  return (
    <PageLayout>
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-3">
        <h2 className="text-2xl font-bold text-foreground tracking-tight">Competitive Advantage</h2>
        <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
          How the Agentic AI FTTP Cost Intelligence Engine outperforms traditional manual and semi-automated costing approaches.
        </p>
      </motion.div>

      {/* Business Impact KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {BENEFITS.map((b, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-4 rounded-lg bg-card border border-border text-center"
          >
            <b.icon className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold text-primary font-mono">{b.metric}</p>
            <p className="text-xs text-muted-foreground mt-1">{b.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Comparison Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="rounded-lg bg-card border border-border overflow-hidden">
        <div className="p-4 border-b border-border">
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider">Feature Comparison</h3>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left p-3 text-xs text-muted-foreground uppercase tracking-wider font-medium">Feature</th>
              <th className="text-center p-3 text-xs text-muted-foreground uppercase tracking-wider font-medium">Traditional Approach</th>
              <th className="text-center p-3 text-xs text-muted-foreground uppercase tracking-wider font-medium">Proposed System</th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON_DATA.map((row, i) => (
              <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                <td className="p-3 text-foreground">{row.feature}</td>
                <td className="p-3 text-center">
                  {row.traditional
                    ? <CheckCircle2 className="h-4 w-4 text-primary inline-block" />
                    : <XCircle className="h-4 w-4 text-muted-foreground/40 inline-block" />}
                </td>
                <td className="p-3 text-center">
                  {row.proposed
                    ? <CheckCircle2 className="h-4 w-4 text-primary inline-block" />
                    : <XCircle className="h-4 w-4 text-muted-foreground/40 inline-block" />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      {/* Key Differentiators */}
      <div>
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Key Differentiators</h3>
        <div className="grid grid-cols-3 gap-4">
          {DIFFERENTIATORS.map((d, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              className="p-4 rounded-lg bg-card border border-border hover:border-primary/30 transition-colors"
            >
              <d.icon className="h-5 w-5 text-primary mb-2" />
              <h4 className="text-sm font-semibold text-foreground mb-1">{d.title}</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{d.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
    </PageLayout>
  );
}
