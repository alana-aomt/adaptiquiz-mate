import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { AuthPage } from "@/pages/AuthPage";
import { Dashboard } from "@/pages/Dashboard";
import { MinhasTurmas } from "@/pages/MinhasTurmas";
import { Quizzes } from "@/pages/Quizzes";
import { QuizPage } from "@/pages/QuizPage";
import { Sessoes } from "@/pages/Sessoes";
import { BancoDeQuestoes } from "@/pages/BancoDeQuestoes";
import { Usuarios } from "@/pages/Usuarios";
import { Configuracoes } from "@/pages/Configuracoes";
import { LayoutWrapper } from "@/components/LayoutWrapper";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Logout } from "@/components/Logout";
import { TabSwitchDiagnostics } from "@/components/TabSwitchDiagnostics";
import { DiagnosticsInstructions } from "@/components/DiagnosticsInstructions";
import { GlobalReloadTracker } from "@/components/GlobalReloadTracker";
import { Footer } from "@/components/Footer";
import { useAuthError } from "@/hooks/useAuthError";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsOfUse from "@/pages/TermsOfUse";
import Help from "@/pages/Help";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutos
      refetchOnWindowFocus: false,
    },
  },
});

// Listener para erros de autenticação dentro do contexto do Router
const AuthErrorListener = () => {
  useAuthError();
  return null;
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient} data-testid="query-client">
      <TooltipProvider>
        <GlobalReloadTracker />
        <Toaster />
        <Sonner />
      <div className="min-h-screen flex flex-col">
        <BrowserRouter data-react-router="true">
          {/* Listener de erros de autenticação dentro do contexto do Router */}
          <AuthErrorListener />
          <Routes>
            <Route path="/" element={<AuthPage />} />

            {/* Rotas protegidas com layout */}
            <Route path="/app" element={
              <ProtectedRoute>
                <LayoutWrapper />
              </ProtectedRoute>
            }>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="minhas-turmas" element={<MinhasTurmas />} />
              <Route path="quizzes" element={<Quizzes />} />
              <Route path="quiz/:id" element={<QuizPage />} />
              <Route path="quiz/:id/test" element={<QuizPage />} />
              <Route path="sessoes" element={<Sessoes />} />
              <Route path="banco-de-questoes" element={<BancoDeQuestoes />} />
              <Route path="usuarios" element={<Usuarios />} />
              <Route path="configuracoes" element={<Configuracoes />} />
            </Route>

            {/* Rotas públicas com footer */}
            <Route path="/legacy" element={
              <div className="min-h-screen flex flex-col">
                <Index />
                <Footer />
              </div>
            } />
            <Route path="/logout" element={<Logout />} />
            <Route path="/diagnostics" element={
              <div className="min-h-screen flex flex-col">
                <DiagnosticsInstructions />
                <Footer />
              </div>
            } />
            <Route path="/privacy" element={
              <div className="min-h-screen flex flex-col">
                <PrivacyPolicy />
                <Footer />
              </div>
            } />
            <Route path="/terms" element={
              <div className="min-h-screen flex flex-col">
                <TermsOfUse />
                <Footer />
              </div>
            } />
            <Route path="/help" element={
              <div className="min-h-screen flex flex-col">
                <Help />
                <Footer />
              </div>
            } />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </div>
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;