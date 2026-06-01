import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2 } from "lucide-react";
import Dashboard from "./pages/Dashboard";
import Copilot from "./pages/Copilot";
import DiagnosticNew from "./pages/DiagnosticNew";
import DiagnosticDetail from "./pages/DiagnosticDetail";
import ApprovalsPanel from "./pages/ApprovalsPanel";
import AuditDashboard from "./pages/AuditDashboard";
import DocumentsManager from "./pages/DocumentsManager";
import V2Dashboard from "./pages/V2Dashboard";
import V2Copilot from "./pages/V2Copilot";
import V2Diagnostics from "./pages/V2Diagnostics";
import V2Documents from "./pages/V2Documents";
import V2Reports from "./pages/V2Reports";
import AdminDashboard from "./pages/AdminDashboard";
import { CostOptimizationDashboard } from "./pages/CostOptimizationDashboard";
import { IncidentResponseDashboard } from "./pages/IncidentResponseDashboard";

// Componente para proteger rotas que requerem autenticação
function ProtectedRoute({ component: Component }: { component: React.ComponentType<any> }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirecionar para home se não autenticado
    window.location.href = '/';
    return null;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Rotas Públicas */}
      <Route path="/" component={Home} />
      <Route path="/404" component={NotFound} />

      {/* Rotas Protegidas - V3 */}
      <Route path="/dashboard" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/copilot" component={() => <ProtectedRoute component={Copilot} />} />
      <Route path="/diagnostics/new" component={() => <ProtectedRoute component={DiagnosticNew} />} />
      <Route path="/diagnostics/:id" component={() => <ProtectedRoute component={DiagnosticDetail} />} />
      <Route path="/approvals" component={() => <ProtectedRoute component={ApprovalsPanel} />} />
      <Route path="/audit" component={() => <ProtectedRoute component={AuditDashboard} />} />
      <Route path="/documents" component={() => <ProtectedRoute component={DocumentsManager} />} />

      {/* Rotas Protegidas - V2 */}
      <Route path="/v2" component={() => <ProtectedRoute component={V2Dashboard} />} />
      <Route path="/v2/copilot" component={() => <ProtectedRoute component={V2Copilot} />} />
      <Route path="/v2/diagnostics" component={() => <ProtectedRoute component={V2Diagnostics} />} />
      <Route path="/v2/documents" component={() => <ProtectedRoute component={V2Documents} />} />
      <Route path="/v2/reports" component={() => <ProtectedRoute component={V2Reports} />} />

      {/* Rotas Protegidas - Admin */}
      <Route path="/admin/dashboard" component={() => <ProtectedRoute component={AdminDashboard} />} />

      {/* Rotas Protegidas - Operations */}
      <Route path="/operations/costs" component={() => <ProtectedRoute component={CostOptimizationDashboard} />} />
      <Route path="/operations/incidents" component={() => <ProtectedRoute component={IncidentResponseDashboard} />} />

      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="dark"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
