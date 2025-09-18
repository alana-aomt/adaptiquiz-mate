import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SupabaseService, supabase } from "@/services/supabase";
import { StudentDashboardNew } from "@/components/StudentDashboardNew";
import { TeacherDashboardNew } from "@/components/TeacherDashboardNew";
import { Quiz } from "@/components/Quiz";
import { QuizResults } from "@/components/QuizResults";
import { PreConfiguredQuiz, QuizResults as QuizResultsType } from "@/services/supabase";

type DashboardState = 'student-dashboard' | 'teacher-dashboard' | 'quiz' | 'results';

interface QuizConfig {
  quiz: PreConfiguredQuiz;
  studentName: string;
  studentId: string;
}

export const Dashboard = () => {
  const navigate = useNavigate();
  const [currentState, setCurrentState] = useState<DashboardState | null>(null);
  const [user, setUser] = useState<any>(null);
  const [quizConfig, setQuizConfig] = useState<QuizConfig | null>(null);
  const [quizResults, setQuizResults] = useState<QuizResultsType | null>(null);

  useEffect(() => {
    const checkUser = async () => {
      const currentUser = await SupabaseService.getCurrentUser();
      if (!currentUser) {
        navigate('/');
        return;
      }

      setUser(currentUser);
      const role = currentUser.user_metadata?.role || 'student';
      setCurrentState(role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard');
    };

    checkUser();

    // Escutar mudanças de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT' || !session?.user) {
          navigate('/');
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await SupabaseService.signOut();
    navigate('/');
  };

  const handleStartQuiz = (quiz: PreConfiguredQuiz) => {
    if (!user) return;

    setQuizConfig({
      quiz,
      studentName: user.user_metadata?.name || user.email,
      studentId: user.id
    });
    setCurrentState('quiz');
  };

  const handleQuizComplete = (results: QuizResultsType) => {
    setQuizResults(results);
    setCurrentState('results');
  };

  const handleRestartQuiz = () => {
    setQuizResults(null);
    setCurrentState('student-dashboard');
  };

  const handleBackToDashboard = () => {
    setQuizConfig(null);
    setQuizResults(null);
    if (user) {
      const role = user.user_metadata?.role || 'student';
      setCurrentState(role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard');
    }
  };

  if (!currentState || !user) {
    return <div>Carregando...</div>;
  }

  return (
    <div data-component="dashboard" data-state={currentState}>
      {(() => {
        switch (currentState) {
          case 'student-dashboard':
            return (
              <StudentDashboardNew
                user={user}
                onLogout={handleLogout}
              />
            );

          case 'teacher-dashboard':
            return (
              <TeacherDashboardNew
                user={user}
                onLogout={handleLogout}
              />
            );

          case 'quiz':
            if (!quizConfig) return null;
            return (
              <Quiz
                topic={quizConfig.quiz.topic}
                questionCount={quizConfig.quiz.question_count}
                initialDifficulty={quizConfig.quiz.difficulty}
                studentName={quizConfig.studentName}
                studentId={quizConfig.studentId}
                onComplete={handleQuizComplete}
                isPreConfigured={true}
                quizId={quizConfig.quiz.id}
                classId={quizConfig.quiz.class_id}
              />
            );

          case 'results':
            if (!quizResults) return null;
            return (
              <QuizResults
                results={quizResults}
                onRestart={handleRestartQuiz}
                onBackToDashboard={handleBackToDashboard}
              />
            );

          default:
            return <div>Estado inválido</div>;
        }
      })()}
    </div>
  );
};