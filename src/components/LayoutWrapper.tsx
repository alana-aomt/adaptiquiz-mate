import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Layout } from "./Layout";
import { SupabaseService } from "@/services/supabase";

export const LayoutWrapper = () => {
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await SupabaseService.getCurrentUser();
      setUser(currentUser);
    };
    loadUser();
  }, []);

  const handleLogout = async () => {
    await SupabaseService.signOut();
    navigate('/');
  };

  return <Layout user={user} onLogout={handleLogout} />;
};