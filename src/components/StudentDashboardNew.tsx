import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MetricCard, MiniLineChart } from "@/components/ui/metric-card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { useToast } from "@/hooks/use-toast";
import { SupabaseService } from "@/services/supabase";
import {
  GraduationCap,
  Users,
  BookOpen,
  PlayCircle,
  History,
  Trophy,
  Clock,
  Target,
  TrendingUp,
  CheckCircle,
  Zap,
  Star,
  ArrowRight,
  Plus
} from "lucide-react";

interface StudentDashboardNewProps {
  user: any;
  onLogout: () => void;
}

interface DashboardStats {
  totalQuizzesCompleted: number;
  averageScore: number;
  totalClasses: number;
  weeklyProgress: number[];
  currentStreak: number;
  timeSpentLearning: string;
  favoriteTopics: string[];
}

interface RecentActivity {
  id: string;
  topic: string;
  score: number;
  completed_at: string;
  difficulty: string;
  class_name?: string;
}

interface AvailableQuiz {
  id: number;
  title: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question_count: number;
  className?: string;
  canAttempt: boolean;
}

export const StudentDashboardNew = React.memo(({ user }: StudentDashboardNewProps) => {
  const [stats, setStats] = useState<DashboardStats>({
    totalQuizzesCompleted: 0,
    averageScore: 0,
    totalClasses: 0,
    weeklyProgress: [0, 0, 0, 0, 0, 0, 0],
    currentStreak: 0,
    timeSpentLearning: "0h",
    favoriteTopics: []
  });
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [availableQuizzes, setAvailableQuizzes] = useState<AvailableQuiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [classCode, setClassCode] = useState("");
  const [isJoiningClass, setIsJoiningClass] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadDashboardData();
  }, [user.id]);

  const handleJoinClass = async () => {
    if (!classCode.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, digite o código da turma.",
        variant: "destructive"
      });
      return;
    }

    setIsJoiningClass(true);
    try {
      const trimmedCode = classCode.trim().toUpperCase();
      const { data: classData, error: classError } = await SupabaseService.getClassByCode(trimmedCode);
      
      if (classError || !classData) {
        toast({
          title: "Erro",
          description: "Código da turma inválido. Verifique e tente novamente.",
          variant: "destructive"
        });
        return;
      }

      // Entrar na turma
      const { error: joinError } = await SupabaseService.joinClass(
        classData.id, 
        user.id, 
        user.user_metadata?.name || user.email
      );

      if (joinError) {
        throw joinError;
      }

      toast({
        title: "Sucesso!",
        description: `Você entrou na turma "${classData.name}".`
      });

      setClassCode("");
      loadDashboardData(); // Recarregar dados

    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Erro ao entrar na turma. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsJoiningClass(false);
    }
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Carregar estatísticas do aluno
      const studentStats = await SupabaseService.getStudentStats(user.id);

      // Carregar turmas do aluno
      const { data: studentClasses, error: classesError } = await SupabaseService.getStudentClasses(user.id);
      const classList = studentClasses?.map((sc: any) => sc.classes).filter(Boolean) || [];

      // Carregar sessões recentes (últimas 5)
      const recentSessions = await SupabaseService.getStudentSessions(user.id);
      const recent = recentSessions.slice(0, 5).map(session => ({
        id: session.id,
        topic: session.topic,
        score: session.score,
        completed_at: session.created_at,
        difficulty: 'medium', // Default, could be enhanced
        class_name: undefined // Could be enhanced with class info
      }));

      // Carregar quizzes disponíveis (próximos 3)
      const allQuizzes = await SupabaseService.getStudentQuizzes(user.id);
      const availableQuizzes = allQuizzes.slice(0, 3).map(quiz => ({
        id: quiz.id!,
        title: quiz.title || quiz.topic,
        topic: quiz.topic,
        difficulty: quiz.difficulty,
        question_count: quiz.question_count,
        className: quiz.className,
        canAttempt: true // Simplified for now
      }));

      setStats({
        ...studentStats,
        totalClasses: classList.length
      });
      setRecentActivities(recent);
      setAvailableQuizzes(availableQuizzes);

    } catch (error) {
      console.error('Erro ao carregar dashboard:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar dashboard. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'hard': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center space-y-4">
          <GraduationCap className="h-12 w-12 animate-spin mx-auto text-blue-600" />
          <p className="text-lg font-medium">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Bem-vindo, {user.user_metadata?.name || user.email}!
          </h1>
          <p className="text-gray-600">
            Continue sua jornada de aprendizado. Aqui está um resumo do seu progresso.
          </p>
        </div>

        {/* Métricas Principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Quizzes Completos"
            value={stats.totalQuizzesCompleted}
            description="Total realizado"
            icon={CheckCircle}
            trend={{ value: 15, label: "este mês", isPositive: true }}
            className="hover:shadow-lg transition-shadow"
          />

          <MetricCard
            title="Pontuação Média"
            value={`${stats.averageScore}%`}
            description="Performance geral"
            icon={Trophy}
            trend={{
              value: stats.averageScore > 75 ? 8 : -3,
              label: "vs. último mês",
              isPositive: stats.averageScore > 75
            }}
            className="hover:shadow-lg transition-shadow"
          >
            <ProgressRing
              value={stats.averageScore}
              max={100}
              size="sm"
              color={stats.averageScore > 80 ? 'success' : stats.averageScore > 60 ? 'warning' : 'danger'}
              showLabel={false}
            />
          </MetricCard>

          <MetricCard
            title="Sequência Atual"
            value={stats.currentStreak}
            description="Dias consecutivos"
            icon={Zap}
            className="hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(stats.currentStreak, 5) }, (_, i) => (
                <Star key={i} className="h-3 w-3 text-yellow-500 fill-current" />
              ))}
            </div>
          </MetricCard>

          <MetricCard
            title="Minhas Turmas"
            value={stats.totalClasses}
            description="Turmas ativas"
            icon={Users}
            className="hover:shadow-lg transition-shadow"
          />
        </div>

        {/* Layout principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Coluna Principal */}
          <div className="lg:col-span-2 space-y-6">

            {/* Entrar em Turma */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Plus className="h-5 w-5 text-primary" />
                </div>
                <h2 className="text-xl font-semibold">Entrar em uma Turma</h2>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label htmlFor="classCode" className="text-sm font-medium">Código da Turma</label>
                  <input
                    id="classCode"
                    type="text"
                    placeholder="Digite o código da turma (ex: ABC123)"
                    value={classCode}
                    onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                    className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={handleJoinClass}
                    disabled={isJoiningClass}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 border-0 text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
                  >
                    {isJoiningClass ? "Entrando..." : "Entrar na Turma"}
                  </Button>
                </div>
              </div>
            </Card>

            {/* Quizzes Disponíveis */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <PlayCircle className="h-5 w-5 text-blue-600" />
                  </div>
                  <h2 className="text-xl font-semibold">Quizzes Disponíveis</h2>
                </div>
                <Link to="/app/quizzes">
                  <Button variant="outline" size="sm">
                    Ver Todos
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>

              {availableQuizzes.length > 0 ? (
                <div className="space-y-4">
                  {availableQuizzes.map((quiz) => (
                    <div key={quiz.id} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 mb-1">{quiz.title}</h3>
                          <p className="text-sm text-gray-600 mb-2">{quiz.topic}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Target className="h-3 w-3" />
                              {quiz.question_count} questões
                            </span>
                            <span className={`capitalize ${getDifficultyColor(quiz.difficulty)}`}>
                              {quiz.difficulty}
                            </span>
                            {quiz.className && (
                              <span className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {quiz.className}
                              </span>
                            )}
                          </div>
                        </div>
                        <Link to="/app/quizzes">
                          <Button size="sm">
                            <PlayCircle className="h-4 w-4 mr-2" />
                            Iniciar
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">Nenhum Quiz Disponível</h3>
                  <p className="text-gray-600 mb-4">Entre em uma turma para ver quizzes disponíveis</p>
                  <Link to="/app/minhas-turmas">
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Entrar em Turma
                    </Button>
                  </Link>
                </div>
              )}
            </Card>

            {/* Progresso Semanal */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                </div>
                <h2 className="text-xl font-semibold">Progresso Semanal</h2>
              </div>

              <div className="h-64 flex items-center justify-center">
                <MiniLineChart data={stats.weeklyProgress} />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">{stats.timeSpentLearning}</div>
                  <div className="text-sm text-gray-600">Tempo Total</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{stats.averageScore}%</div>
                  <div className="text-sm text-gray-600">Média Geral</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">{stats.currentStreak}</div>
                  <div className="text-sm text-gray-600">Sequência</div>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">

            {/* Atividades Recentes */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <History className="h-5 w-5 text-green-600" />
                  </div>
                  <h2 className="text-lg font-semibold">Atividade Recente</h2>
                </div>
                <Link to="/app/sessoes">
                  <Button variant="outline" size="sm">
                    Ver Todas
                  </Button>
                </Link>
              </div>

              {recentActivities.length > 0 ? (
                <div className="space-y-4">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50">
                      <div className="p-1.5 bg-blue-100 rounded-full mt-1">
                        <CheckCircle className="h-3 w-3 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 truncate">
                          {activity.topic}
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          {activity.score}% • {formatDate(activity.completed_at)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <History className="h-8 w-8 mx-auto mb-3 text-gray-400" />
                  <p className="text-sm text-gray-600">Nenhuma atividade ainda</p>
                </div>
              )}
            </Card>

            {/* Links Rápidos */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">Acesso Rápido</h2>
              <div className="space-y-3">
                <Link to="/app/minhas-turmas" className="block">
                  <Button variant="outline" className="w-full justify-start">
                    <Users className="h-4 w-4 mr-2" />
                    Minhas Turmas
                  </Button>
                </Link>
                <Link to="/app/quizzes" className="block">
                  <Button variant="outline" className="w-full justify-start">
                    <PlayCircle className="h-4 w-4 mr-2" />
                    Todos os Quizzes
                  </Button>
                </Link>
                <Link to="/app/sessoes" className="block">
                  <Button variant="outline" className="w-full justify-start">
                    <History className="h-4 w-4 mr-2" />
                    Histórico Completo
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Tópicos Favoritos */}
            {stats.favoriteTopics.length > 0 && (
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4">Tópicos Favoritos</h2>
                <div className="space-y-2">
                  {stats.favoriteTopics.slice(0, 4).map((topic, index) => (
                    <div key={topic} className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      <span className="text-sm text-gray-700">{topic}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

StudentDashboardNew.displayName = "StudentDashboardNew";