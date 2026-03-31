import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import CompetitiveAdvantage from "./pages/CompetitiveAdvantage.tsx";
import ScenarioComparison from "./pages/ScenarioComparison.tsx";
import AuditTrail from "./pages/AuditTrail.tsx";
import KpiDashboard from "./pages/KpiDashboard.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/competitive-advantage" element={<CompetitiveAdvantage />} />
          <Route path="/scenarios" element={<ScenarioComparison />} />
          <Route path="/audit" element={<AuditTrail />} />
          <Route path="/kpi" element={<KpiDashboard />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
