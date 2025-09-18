import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MetricCard, MiniLineChart } from "@/components/ui/metric-card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { LogoutButton } from "@/components/LogoutButton";
import {
  Users,
  BookOpen,
  TrendingUp,
  Target,
  BarChart3,
  Download,
  RefreshCw,
  User,
  ArrowRight,
  Plus,
  CheckCircle,
  PlayCircle,
  Clock,
  Calendar,
  Settings,
  Database,
  GraduationCap
} from "lucide-react";
import { Link } from "react-router-dom";
import { SupabaseService, StudentSession, Class } from "@/services/supabase";
import { useToast } from "@/hooks/use-toast";
import { useSessionHistory } from "@/hooks/useSessionHistory";
import { ConfigurationInstructions } from "./ConfigurationInstructions";

interface Statistics {
  totalSessions: number;
  totalStudents: number;
  averageScore: number;
  totalClasses: number;
  weeklyProgress: number[];
  mostDifficultTopics: Array<{ topic: string; averageScore: number }>;
}

interface TeacherDashboardProps {
  user: any;
  onLogout: () => void;
}

// Componente memoizado para sessões recentes
const RecentSessionItem = React.memo(({ session }: { session: StudentSession }) => (
  <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
    <div className="flex items-center gap-3">
      <div className="p-1.5 bg-blue-100 rounded-full">
        <CheckCircle className="h-3 w-3 text-blue-600" />
      </div>
      <div>
        <p className="font-medium text-sm">{session.student_name}</p>
        <p className="text-xs text-muted-foreground">{session.topic}</p>
      </div>
    </div>
    <div className="text-right">
      <Badge variant="outline" className="text-xs">{session.score.toFixed(0)}%</Badge>
      <p className="text-xs text-muted-foreground mt-1">
        {new Date(session.created_at).toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: 'short'
        })}
      </p>
    </div>
  </div>
));

// Componente para links rápidos
const QuickActionCard = React.memo(({
  to,
  icon: Icon,
  title,
  description,
  iconColor = "text-blue-600",
  iconBg = "bg-blue-100"
}: {
  to: string;
  icon: any;
  title: string;
  description: string;
  iconColor?: string;
  iconBg?: string;
}) => (
  <Link to={to} className="block">
    <Card className="p-4 hover:shadow-md transition-all duration-200 hover:scale-105">
      <div className="flex items-start gap-3">
        <div className={`p-2 ${iconBg} rounded-lg`}>
          <Icon className={`h-5 w-5 ${iconColor}`} />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-sm mb-1">{title}</h3>
          <p className="text-xs text-muted-foreground">{description}</p>
          <div className="mt-2 flex items-center text-xs text-blue-600">
            <span>Acessar</span>
            <ArrowRight className="h-3 w-3 ml-1" />
          </div>
        </div>
      </div>
    </Card>
  </Link>
));

export const TeacherDashboardNew = ({ user, onLogout }: TeacherDashboardProps) => {
  const [statistics, setStatistics] = useState<Statistics>({
    totalSessions: 0,
    totalStudents: 0,
    averageScore: 0,
    totalClasses: 0,
    weeklyProgress: [0, 0, 0, 0, 0, 0, 0],
    mostDifficultTopics: []
  });
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  
  const { toast } = useToast();
  const { sessions, classes, loading: sessionLoading } = useSessionHistory();

  // Computar estatísticas baseadas nos dados carregados
  const recentSessions = useMemo(() => sessions.slice(0, 5), [sessions]);

  // Carregar estatísticas do dashboard
  useEffect(() => {
    const loadStatistics = async () => {
      try {
        setLoading(true);
        const stats = await SupabaseService.getStatistics();

        // Calcular progresso semanal mockado (pode ser implementado)
        const weeklyProgress = [65, 72, 68, 85, 79, 92, 88];

        setStatistics({
          ...stats,
          totalClasses: classes.length,
          weeklyProgress
        });
      } catch (error: any) {
        console.error('Erro ao carregar estatísticas:', error);
        setHasError(true);
        setErrorMessage(error.message || 'Erro desconhecido');
        toast({
          title: "Erro ao carregar estatísticas",
          description: "Houve um problema ao carregar as estatísticas do dashboard.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    if (!sessionLoading) {
      loadStatistics();
    }
  }, [sessionLoading, classes.length, toast]);

  const exportToCSV = useCallback(() => {
    if (!sessions.length) return;

    const headers = [
      'ID', 'Aluno', 'Tópico', 'Data', 'Questões', 'Acertos', 'Pontuação'
    ];

    const csvContent = [
      headers.join(','),
      ...sessions.map(session => [
        session.id,
        `"${session.student_name}"`,
        `"${session.topic}"`,
        new Date(session.created_at).toLocaleDateString('pt-BR'),
        session.total_questions,
        session.correct_answers,
        session.score.toFixed(1)
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `quiz_sessions_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [sessions]);











  if (loading || sessionLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <BarChart3 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-lg font-medium text-gray-700">Carregando dashboard...</p>
          <p className="text-sm text-gray-500 mt-2">Aguarde enquanto carregamos seus dados</p>
        </div>
      </div>
    );
  }

  if (hasError) {
    // Se for erro de configuração do Supabase, mostrar instruções
    if (errorMessage.includes('Supabase') || errorMessage.includes('configuração')) {
      return <ConfigurationInstructions />;
    }
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
              <X className="h-6 w-6 text-red-600" />
            </div>
            <h3 className="text-lg font-medium text-red-800 mb-2">Erro de Configuração</h3>
            <p className="text-sm text-red-600 mb-4">
              {errorMessage.includes('Supabase') 
                ? 'Problema de configuração do banco de dados. Verifique as configurações do Supabase no arquivo .env'
                : 'Houve um problema ao carregar os dados do dashboard.'}
            </p>
            <div className="space-y-2">
              <Button 
                onClick={() => window.location.reload()} 
                variant="outline" 
                size="sm"
                className="mr-2"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Recarregar
              </Button>
              <Button 
                onClick={() => setHasError(false)} 
                variant="outline" 
                size="sm"
              >
                Tentar Novamente
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Dashboard do Professor
              </h1>
              <p className="text-gray-600">
                Bem-vindo, {user.user_metadata?.name || user.email}! Aqui está o resumo da sua atividade acadêmica.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={exportToCSV}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Exportar CSV
              </Button>
              <LogoutButton />
            </div>
          </div>
        </div>

        {/* Métricas Principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Total de Sessões"
            value={statistics.totalSessions}
            description="Quizzes realizados"
            icon={BookOpen}
            trend={{ value: 12, label: "este mês", isPositive: true }}
            className="hover:shadow-lg transition-shadow"
          />

          <MetricCard
            title="Alunos Únicos"
            value={statistics.totalStudents}
            description="Estudantes ativos"
            icon={Users}
            trend={{ value: 8, label: "novos este mês", isPositive: true }}
            className="hover:shadow-lg transition-shadow"
          />

          <MetricCard
            title="Pontuação Média"
            value={`${statistics.averageScore.toFixed(1)}%`}
            description="Performance geral"
            icon={TrendingUp}
            trend={{
              value: statistics.averageScore > 75 ? 5 : -2,
              label: "vs. último mês",
              isPositive: statistics.averageScore > 75
            }}
            className="hover:shadow-lg transition-shadow"
          >
            <ProgressRing
              value={statistics.averageScore}
              max={100}
              size="sm"
              color={statistics.averageScore > 80 ? 'success' : statistics.averageScore > 60 ? 'warning' : 'danger'}
              showLabel={false}
            />
          </MetricCard>

          <MetricCard
            title="Turmas Ativas"
            value={statistics.totalClasses}
            description="Salas de aula"
            icon={Target}
            className="hover:shadow-lg transition-shadow"
          />
        </div>

        {/* Layout principal */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Coluna Principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Acesso Rápido */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Settings className="h-5 w-5 text-blue-600" />
                </div>
                <h2 className="text-xl font-semibold">Acesso Rápido</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <QuickActionCard
                  to="/app/minhas-turmas"
                  icon={Users}
                  title="Gerenciar Turmas"
                  description="Criar, editar e visualizar suas turmas"
                  iconColor="text-blue-600"
                  iconBg="bg-blue-100"
                />
                <QuickActionCard
                  to="/app/quizzes"
                  icon={PlayCircle}
                  title="Criar Quizzes"
                  description="Configure novos quizzes para suas turmas"
                  iconColor="text-green-600"
                  iconBg="bg-green-100"
                />
                <QuickActionCard
                  to="/app/sessoes"
                  icon={BarChart3}
                  title="Ver Relatórios"
                  description="Analise o desempenho dos alunos"
                  iconColor="text-purple-600"
                  iconBg="bg-purple-100"
                />
                <QuickActionCard
                  to="/app/banco-de-questoes"
                  icon={Database}
                  title="Banco de Questões"
                  description="Gerencie suas questões personalizadas"
                  iconColor="text-orange-600"
                  iconBg="bg-orange-100"
                />
                <QuickActionCard
                  to="/app/usuarios"
                  icon={User}
                  title="Usuários"
                  description="Administrar contas e permissões"
                  iconColor="text-red-600"
                  iconBg="bg-red-100"
                />
                <div className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg">
                  <div className="text-center">
                    <Plus className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <p className="text-sm text-gray-600">Mais recursos em breve</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Progresso Semanal */}
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                </div>
                <h2 className="text-xl font-semibold">Atividade Semanal</h2>
              </div>

              <div className="h-64 flex items-center justify-center">
                <MiniLineChart data={statistics.weeklyProgress} />
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">{statistics.totalSessions}</div>
                  <div className="text-sm text-gray-600">Total Sessões</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{statistics.averageScore.toFixed(0)}%</div>
                  <div className="text-sm text-gray-600">Média Geral</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">{statistics.totalClasses}</div>
                  <div className="text-sm text-gray-600">Turmas Ativas</div>
                </div>
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Atividade Recente */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Clock className="h-5 w-5 text-green-600" />
                  </div>
                  <h2 className="text-lg font-semibold">Atividade Recente</h2>
                </div>
                <Link to="/app/sessoes">
                  <Button variant="outline" size="sm">
                    Ver Todas
                  </Button>
                </Link>
              </div>

              {recentSessions.length > 0 ? (
                <div className="space-y-3">
                  {recentSessions.map((session) => (
                    <RecentSessionItem key={session.id} session={session} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Clock className="h-8 w-8 mx-auto mb-3 text-gray-400" />
                  <p className="text-sm text-gray-600">Nenhuma atividade recente</p>
                </div>
              )}
            </Card>

            {/* Resumo das Turmas */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <GraduationCap className="h-5 w-5 text-blue-600" />
                  </div>
                  <h2 className="text-lg font-semibold">Suas Turmas</h2>
                </div>
                <Link to="/app/minhas-turmas">
                  <Button variant="outline" size="sm">
                    Gerenciar
                  </Button>
                </Link>
              </div>

              {classes.length > 0 ? (
                <div className="space-y-3">
                  {classes.slice(0, 3).map((classItem) => (
                    <div key={classItem.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                      <div>
                        <p className="font-medium text-sm">{classItem.name}</p>
                        <p className="text-xs text-gray-600">Código: {classItem.code}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">
                          {new Date(classItem.created_at).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                  ))}
                  {classes.length > 3 && (
                    <div className="text-center pt-3">
                      <Link to="/app/minhas-turmas">
                        <Button variant="ghost" size="sm">
                          Ver mais {classes.length - 3} turmas
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Users className="h-8 w-8 mx-auto mb-3 text-gray-400" />
                  <p className="text-sm text-gray-600 mb-2">Nenhuma turma criada</p>
                  <Link to="/app/minhas-turmas">
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Criar Primeira Turma
                    </Button>
                  </Link>
                </div>
              )}
            </Card>
          </div>
        </div>





      </div>
    </div>
  );
};

// Memoizar o componente principal para evitar re-renderizações desnecessárias
export default React.memo(TeacherDashboardNew);
