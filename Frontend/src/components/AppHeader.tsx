import { Link, useLocation } from "react-router-dom";
import { Network, Activity, GitCompare, FileSearch, BarChart3, Trophy } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AGENT_NAMES, type CurrencyCode, CURRENCY_CONFIG } from "@/lib/costEngine";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: Network },
  { to: "/scenarios", label: "Scenarios", icon: GitCompare },
  { to: "/audit", label: "Audit Trail", icon: FileSearch },
  { to: "/kpi", label: "KPIs", icon: BarChart3 },
  { to: "/competitive-advantage", label: "Advantage", icon: Trophy },
];

interface AppHeaderProps {
  currency?: CurrencyCode;
  onCurrencyChange?: (c: CurrencyCode) => void;
}

export function AppHeader({ currency, onCurrencyChange }: AppHeaderProps) {
  const location = useLocation();

  return (
    <header className="border-b border-border glass sticky top-0 z-50">
      <div className="max-w-[1600px] mx-auto px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center glow-primary">
              <Network className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground tracking-tight">FTTP Cost Intelligence Platform</h1>
              <p className="text-xs text-muted-foreground">Powered by Agentic AI</p>
            </div>
          </Link>

          <nav className="flex items-center gap-1 ml-4">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {currency && onCurrencyChange && (
            <Select value={currency} onValueChange={(v) => onCurrencyChange(v as CurrencyCode)}>
              <SelectTrigger className="w-[100px] h-8 text-xs bg-muted border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(CURRENCY_CONFIG) as CurrencyCode[]).map((code) => (
                  <SelectItem key={code} value={code}>
                    {CURRENCY_CONFIG[code].symbol} {code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
            <Activity className="h-3 w-3 text-primary animate-pulse-glow" />
            <span>{AGENT_NAMES.length} Agents Online</span>
          </div>
        </div>
      </div>
    </header>
  );
}
