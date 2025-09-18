import { Auth } from "@/components/Auth";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SupabaseService } from "@/services/supabase";

export const AuthPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Verificar se há usuário já logado
    const checkUser = async () => {
      const currentUser = await SupabaseService.getCurrentUser();
      if (currentUser) {
        navigate('/app/dashboard');
      }
    };

    checkUser();
  }, [navigate]);

  const handleAuthSuccess = () => {
    navigate('/app/dashboard');
  };

  return <Auth onAuthSuccess={handleAuthSuccess} />;
};