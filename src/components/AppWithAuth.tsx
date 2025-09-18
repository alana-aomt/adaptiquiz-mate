import { useState, useEffect } from "react";
import { SupabaseService, supabase } from "@/services/supabase";
import { Auth } from "./Auth";
import { StudentDashboard } from "./StudentDashboard";
import { TeacherDashboardNew } from "./TeacherDashboardNew";
import { EnhancedStudentDashboard } from "./EnhancedStudentDashboard";
import { Quiz } from "./Quiz";
import { QuizResults } from "./QuizResults";
import { PreConfiguredQuiz, QuizResults as QuizResultsType } from "@/services/supabase";

type AppState = 'auth' | 'student-dashboard' | 'teacher-dashboard' | 'quiz' | 'results';

interface QuizConfig {
  quiz: PreConfiguredQuiz;
  studentName: string;
  studentId: string;
}

export const AppWithAuth = () => {
  const [currentState, setCurrentState] = useState<AppState>('auth');
  const [user, setUser] = useState<any>(null);
  const [quizConfig, setQuizConfig] = useState<QuizConfig | null>(null);
  const [quizResults, setQuizResults] = useState<QuizResultsType | null>(null);

  useEffect(() => {
    // Verificar se há usuário logado
    const checkUser = async () => {
      const currentUser = await SupabaseService.getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
        // Determinar dashboard baseado no role
        const role = currentUser.user_metadata?.role || 'student';
        setCurrentState(role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard');
      }
    };

    checkUser();

    // Escutar mudanças de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          setUser(session.user);
          const role = session.user.user_metadata?.role || 'student';
          setCurrentState(role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard');
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setCurrentState('auth');
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleAuthSuccess = (authenticatedUser: any) => {
    setUser(authenticatedUser);
    const role = authenticatedUser.user_metadata?.role || 'student';
    setCurrentState(role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentState('auth');
    setQuizConfig(null);
    setQuizResults(null);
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
    } else {
      setCurrentState('auth');
    }
  };

  // Renderizar componente baseado no estado atual
  return (
    <div data-component="app-with-auth" data-state={currentState}>
      {(() => {
        switch (currentState) {
          case 'auth':
            return <Auth onAuthSuccess={handleAuthSuccess} />;
          
          case 'student-dashboard':
            return (
              <EnhancedStudentDashboard
                user={user}
                onLogout={handleLogout}
                onStartQuiz={handleStartQuiz}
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
            return <Auth onAuthSuccess={handleAuthSuccess} />;
        }
      })()}
    </div>
  );
};
