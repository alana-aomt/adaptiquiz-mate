import { useState, useEffect } from "react";
import { QuestionBankViewer } from "@/components/QuestionBankViewer";
import { SupabaseService } from "@/services/supabase";

export const BancoDeQuestoes = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await SupabaseService.getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        console.error('Erro ao carregar usuário:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  if (loading) {
    return <div className="flex justify-center p-8">Carregando banco de questões...</div>;
  }

  if (!user) {
    return <div className="flex justify-center p-8">Usuário não autenticado.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Banco de Questões</h1>
          <p className="text-gray-600 mt-1">
            Gerencie suas questões personalizadas para os quizzes
          </p>
        </div>
      </div>

      <QuestionBankViewer user={user} shouldLoad={true} />
    </div>
  );
};