import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SupabaseService } from "@/services/supabase";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, LogOut, CheckCircle } from "lucide-react";

export const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const performLogout = async () => {
      try {
        await SupabaseService.signOut();
        // Redirecionar para a página inicial após logout
        navigate("/", { replace: true });
      } catch (error) {
        console.error("Erro ao fazer logout:", error);
        // Mesmo com erro, redirecionar para a página inicial
        navigate("/", { replace: true });
      }
    };

    // Executar logout automaticamente
    performLogout();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-primary flex items-center justify-center p-4">
      <Card className="p-8 shadow-elegant backdrop-blur-sm bg-white/95 max-w-md w-full text-center">
        <div className="space-y-4">
          <div className="flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
          <h2 className="text-xl font-semibold">Fazendo logout...</h2>
          <p className="text-muted-foreground">
            Aguarde enquanto você é desconectado do sistema.
          </p>
          <div className="pt-4">
            <Button
              onClick={() => navigate("/")}
              variant="outline"
              className="w-full"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Voltar ao Início
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
