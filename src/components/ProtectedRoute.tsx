import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { SupabaseService } from "@/services/supabase";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await SupabaseService.getCurrentUser();
        setIsAuthenticated(!!user);
        
        // Se conseguiu obter usuário, resetar contador de tentativas
        if (user) {
          setRetryCount(0);
        }
      } catch (error: any) {
        console.warn('⚠️ Erro na verificação de autenticação:', error.message);
        
        // Se é erro de sessão ausente e ainda não tentou muitas vezes, tentar novamente
        if (error.message?.includes('Auth session missing') && retryCount < 3) {
          setTimeout(() => {
            setRetryCount(prev => prev + 1);
          }, 1000); // Tentar novamente em 1 segundo
        } else {
          // Após várias tentativas, considerar não autenticado
          setIsAuthenticated(false);
        }
      }
    };

    checkAuth();
  }, [retryCount]);

  if (isAuthenticated === null) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Verificando autenticação...</p>
          {retryCount > 0 && (
            <p className="text-sm text-gray-500">Tentativa {retryCount}/3</p>
          )}
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};