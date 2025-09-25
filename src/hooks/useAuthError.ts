import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { SupabaseService } from '@/services/supabase';

export const useAuthError = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Interceptor global para erros de autenticação
    const handleAuthError = async (error: any) => {
      if (error?.message?.includes('Invalid Refresh Token') || 
          error?.message?.includes('Refresh Token Not Found') ||
          error?.message?.includes('JWT expired') ||
          error?.message?.includes('AuthApiError')) {
        
        console.warn('🔄 Erro de autenticação detectado, fazendo logout...');
        
        try {
          // Fazer logout limpo
          await SupabaseService.signOut();
          
          // Mostrar notificação
          toast({
            title: "Sessão Expirada",
            description: "Sua sessão expirou. Por favor, faça login novamente.",
            variant: "destructive",
          });
          
          // Redirecionar para login
          navigate('/', { replace: true });
          
        } catch (logoutError) {
          console.error('❌ Erro ao fazer logout:', logoutError);
          
          // Forçar redirecionamento mesmo com erro
          window.location.href = '/';
        }
      }
    };

    // Interceptar erros não tratados
    const originalConsoleError = console.error;
    console.error = (...args) => {
      // Verificar se é erro de autenticação
      const errorMessage = args.join(' ');
      
      // Ignorar erros temporários de AuthSessionMissingError
      if (errorMessage.includes('AuthSessionMissingError') || 
          errorMessage.includes('Auth session missing')) {
        // Não interceptar - é um erro temporário comum
        originalConsoleError.apply(console, args);
        return;
      }
      
      if (errorMessage.includes('AuthApiError') || 
          errorMessage.includes('Invalid Refresh Token') ||
          errorMessage.includes('Refresh Token Not Found')) {
        handleAuthError({ message: errorMessage });
      }
      
      // Chamar console.error original
      originalConsoleError.apply(console, args);
    };

    // Cleanup
    return () => {
      console.error = originalConsoleError;
    };
  }, [navigate, toast]);

  return null;
};
