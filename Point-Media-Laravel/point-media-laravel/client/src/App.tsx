import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import JobDetail from "./pages/JobDetail";
import Access from "./pages/Access";
import ApplyJob from "./pages/ApplyJob";
import MyApplications from "./pages/MyApplications";
import CandidateProfile from "./pages/CandidateProfile";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminJobs from "./pages/admin/AdminJobs";
import AdminCandidates from "./pages/admin/AdminCandidates";
import AdminTalents from "./pages/admin/AdminTalents";
import AdminSettings from "./pages/admin/AdminSettings";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/acesso"} component={Access} />
      <Route path={"/candidaturas"} component={MyApplications} />
      <Route path={"/perfil"} component={CandidateProfile} />
      <Route path={"/admin"} component={AdminDashboard} />
      <Route path={"/admin/vagas"} component={AdminJobs} />
      <Route path={"/admin/candidatos"} component={AdminCandidates} />
      <Route path={"/admin/talentos"} component={AdminTalents} />
      <Route path={"/admin/configuracoes"} component={AdminSettings} />
      <Route path={"/vagas/:slug/candidatar"} component={ApplyJob} />
      <Route path={"/vagas/:slug"} component={JobDetail} />
      <Route path={"/404"} component={NotFound} />
      {/* Página para endereços não encontrados. */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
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
