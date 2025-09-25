import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { Quiz } from "@/components/Quiz";
import { QuizResults } from "@/components/QuizResults";
import { SupabaseService } from "@/services/supabase";
import { useToast } from "@/hooks/use-toast";
import { debugLog } from "@/utils/debug";

interface QuizPageState {
  quiz: any;
  isPreConfigured: boolean;
}

export const QuizPage = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [quizResults, setQuizResults] = useState<any>(null);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        setLoading(true);
        
        // Carregar usuário atual
        const currentUser = await SupabaseService.getCurrentUser();
        if (!currentUser) {
          navigate('/');
          return;
        }
        setUser(currentUser);

        // Verificar se veio da navegação com estado
        const state = location.state as QuizPageState;
        if (state?.quiz && state?.isPreConfigured) {
          setQuiz(state.quiz);
          setLoading(false);
          return;
        }

        // Se não veio com estado, buscar o quiz pelo ID
        if (id) {
          // TODO: Implementar busca do quiz por ID
          toast({
            title: "Erro",
            description: "Quiz não encontrado.",
            variant: "destructive",
          });
          navigate('/app/quizzes');
        }
      } catch (error) {
        console.error('Erro ao carregar quiz:', error);
        toast({
          title: "Erro",
          description: "Não foi possível carregar o quiz.",
          variant: "destructive",
        });
        navigate('/app/quizzes');
      } finally {
        setLoading(false);
      }
    };

    loadQuiz();
  }, [id, location.state, navigate, toast]);

  const handleQuizComplete = (results: any) => {
    debugLog.log('🎯 Quiz concluído com resultados:', results);
    setQuizResults(results);
    setShowResults(true);
    
    toast({
      title: "Quiz Concluído",
      description: "Parabéns! Você concluiu o quiz.",
    });
  };

  const handleRestartQuiz = () => {
    setShowResults(false);
    setQuizResults(null);
    // Recarregar a página para reiniciar o quiz
    window.location.reload();
  };

  const handleBackToQuizzes = () => {
    navigate('/app/quizzes');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando quiz...</p>
        </div>
      </div>
    );
  }

  if (!quiz || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Quiz não encontrado</h2>
          <p className="text-gray-600 mb-4">O quiz solicitado não foi encontrado.</p>
          <button
            onClick={() => navigate('/app/quizzes')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Voltar para Quizzes
          </button>
        </div>
      </div>
    );
  }

  // Se os resultados estão sendo mostrados, exibir o componente de resultados
  if (showResults && quizResults) {
    return (
      <div className="min-h-screen bg-gradient-secondary">
        <QuizResults
          results={quizResults}
          topic={quiz.topic}
          onRestart={handleRestartQuiz}
          onBackToDashboard={handleBackToQuizzes}
        />
      </div>
    );
  }

  debugLog.log('👤 Dados do usuário:', {
    id: user.id,
    email: user.email,
    metadata: user.user_metadata
  });
  
  debugLog.log('🎯 Student ID que será passado para o Quiz:', user.id);

  return (
    <div className="min-h-screen bg-gray-50">
      <Quiz
        topic={quiz.topic}
        questionCount={quiz.question_count}
        initialDifficulty={quiz.difficulty}
        studentName={user.user_metadata?.name || user.email}
        studentId={user.id}
        onComplete={handleQuizComplete}
        isPreConfigured={true}
        quizId={quiz.id}
        classId={quiz.class_id}
        aiProvider={quiz.ai_provider}
        questionSource={quiz.question_source === 'ia' ? 'generate' : 'bank'}
      />
    </div>
  );
};
