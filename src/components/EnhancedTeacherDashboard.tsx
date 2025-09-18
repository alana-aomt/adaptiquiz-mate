import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MetricCard, MiniBarChart, MiniLineChart } from "@/components/ui/metric-card";
import { UserAvatar, UserAvatarGroup } from "@/components/ui/user-avatar";
import { ProgressRing, MultiProgressRing } from "@/components/ui/progress-ring";
import { StatusBadge, DifficultyBadge, SessionStatusBadge } from "@/components/ui/status-badge";
import { SearchBar, QuickSearch } from "@/components/ui/search-bar";
import { Timeline, TimelineItem } from "@/components/ui/timeline-item";
import { LogoutButton } from "@/components/LogoutButton";
import { Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserManagement } from "./UserManagement";
import { QuestionBankViewer } from "./QuestionBankViewer";
import { SessionHistory } from "./SessionHistory";
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  Clock, 
  Target,
  BarChart3,
  Download,
  RefreshCw,
  Plus,
  Settings,
  Brain,
  GraduationCap,
  Activity,
  Award,
  Zap,
  Eye,
  EyeOff,
  X,
  Filter,
  Database,
  Loader2
} from "lucide-react";
import { SupabaseService, StudentSession, Class, PreConfiguredQuiz, ClassMember } from "@/services/supabase";
import { useToast } from "@/hooks/use-toast";
import { usePersistentData } from "@/hooks/usePersistentData";

interface EnhancedStatistics {
  totalQuestions: number;
  totalSessions: number;
  uniqueStudents: number;
  averageScore: number;
  questionsEasy: number;
  questionsMedium: number;
  questionsHard: number;
  completionRate: number;
  activeSessions: number;
  topicsDistribution: Array<{ topic: string; count: number; color: string }>;
  recentSessions: StudentSession[];
  weeklyProgress: number[];
}

interface EnhancedTeacherDashboardProps {
  user: any;
  onLogout: () => void;
}

export const EnhancedTeacherDashboard = React.memo(({ user, onLogout }: EnhancedTeacherDashboardProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});
  const [activeTab, setActiveTab] = useState("overview");
  
  // Estados específicos por aba (lazy loading)
  const [classes, setClasses] = useState<Class[]>([]);
  const [classMembers, setClassMembers] = useState<ClassMember[]>([]);
  const [quizzes, setQuizzes] = useState<PreConfiguredQuiz[]>([]);
  const [sessions, setSessions] = useState<StudentSession[]>([]);
  
  // Estados de loading por aba
  const [loadingStates, setLoadingStates] = useState({
    overview: false,
    classes: false,
    quizzes: false,
    questions: false,
    sessions: false,
    users: false
  });
  
  const { toast } = useToast();

  // Carregar apenas dados da aba "Visão Geral" inicialmente
  const loadOverviewData = useCallback(async (): Promise<EnhancedStatistics> => {
    try {
      setLoadingStates(prev => ({ ...prev, overview: true }));
      
      const [
        { data: sessionsData },
        { data: questionsData }
      ] = await Promise.all([
        SupabaseService.getRecentSessions(50), // Reduzido para 50
        SupabaseService.getQuestionBank({})
      ]);

      const sessions = sessionsData || [];
      const questions = questionsData?.questions || [];
      
      // Calcular estatísticas básicas
      const totalSessions = sessions.length;
      const uniqueStudents = new Set(sessions.map(s => s.student_id)).size;
      const completedSessions = sessions.filter(s => s.score !== null);
      const averageScore = completedSessions.length > 0 
        ? completedSessions.reduce((sum, s) => sum + (s.score || 0), 0) / completedSessions.length 
        : 0;

      const questionsEasy = questions.filter(q => q.difficulty === 'easy').length;
      const questionsMedium = questions.filter(q => q.difficulty === 'medium').length;
      const questionsHard = questions.filter(q => q.difficulty === 'hard').length;

      const completionRate = totalSessions > 0 ? (completedSessions.length / totalSessions) * 100 : 0;

      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const activeSessions = sessions.filter(s => 
        new Date(s.created_at) > yesterday && s.score === null
      ).length;

      const topicCounts = sessions.reduce((acc, session) => {
        const topic = session.topic || 'Sem tópico';
        acc[topic] = (acc[topic] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
      const topicsDistribution = Object.entries(topicCounts)
        .map(([topic, count], index) => ({
          topic,
          count,
          color: colors[index % colors.length]
        }))
        .slice(0, 6);

      const weeklyProgress = [65, 70, 68, 75, 72, 78, 80];
      const recentSessions = sessions
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 10);

      return {
        totalQuestions: questions.length,
        totalSessions,
        uniqueStudents,
        averageScore,
        questionsEasy,
        questionsMedium,
        questionsHard,
        completionRate,
        activeSessions,
        topicsDistribution,
        recentSessions,
        weeklyProgress
      };
    } catch (error) {
      console.error('Error loading overview data:', error);
      throw error;
    } finally {
      setLoadingStates(prev => ({ ...prev, overview: false }));
    }
  }, []);

  // Carregar dados das turmas (lazy loading)
  const loadClassesData = useCallback(async () => {
    if (classes.length > 0) return; // Já carregado
    
    setLoadingStates(prev => ({ ...prev, classes: true }));
    try {
      const { data: classesData } = await SupabaseService.getTeacherClasses(user.id);
      setClasses(classesData || []);
    } catch (error) {
      console.error('Error loading classes:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar turmas.",
        variant: "destructive"
      });
    } finally {
      setLoadingStates(prev => ({ ...prev, classes: false }));
    }
  }, [classes.length, user.id, toast]);

  // Carregar dados dos quizzes (lazy loading)
  const loadQuizzesData = useCallback(async () => {
    if (quizzes.length > 0) return; // Já carregado
    
    setLoadingStates(prev => ({ ...prev, quizzes: true }));
    try {
      if (classes.length === 0) {
        await loadClassesData();
      }
      
      const quizzesPromises = classes.map(classItem => 
        SupabaseService.getClassQuizzes(classItem.id)
      );
      const quizzesResults = await Promise.all(quizzesPromises);
      const quizzesList = quizzesResults.flatMap(result => result.data || []);
      setQuizzes(quizzesList);
    } catch (error) {
      console.error('Error loading quizzes:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar quizzes.",
        variant: "destructive"
      });
    } finally {
      setLoadingStates(prev => ({ ...prev, quizzes: false }));
    }
  }, [classes, quizzes.length, loadClassesData, toast]);

  // Carregar dados das sessões (lazy loading)
  const loadSessionsData = useCallback(async () => {
    if (sessions.length > 0) return; // Já carregado
    
    setLoadingStates(prev => ({ ...prev, sessions: true }));
    try {
      const { data: sessionsData } = await SupabaseService.getRecentSessions(100);
      setSessions(sessionsData || []);
    } catch (error) {
      console.error('Error loading sessions:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar sessões.",
        variant: "destructive"
      });
    } finally {
      setLoadingStates(prev => ({ ...prev, sessions: false }));
    }
  }, [sessions.length, toast]);

  // Hook para dados da visão geral
  const {
    data: statistics,
    loading: overviewLoading,
    error: overviewError,
    fetchData: refreshOverviewData
  } = usePersistentData(loadOverviewData, `enhanced-dashboard-${user.id}`, {
    cacheTime: 2 * 60 * 1000,
    staleTime: 30 * 1000,
    refetchOnPageVisible: true
  });

  // Carregar dados quando a aba muda
  useEffect(() => {
    switch (activeTab) {
      case 'classes':
        loadClassesData();
        break;
      case 'quizzes':
        loadQuizzesData();
        break;
      case 'sessions':
        loadSessionsData();
        break;
    }
  }, [activeTab, loadClassesData, loadQuizzesData, loadSessionsData]);

  // Função para exportar dados em CSV
  const handleExportCSV = useCallback(() => {
    if (!statistics) return;

    const csvData = [
      ['Métrica', 'Valor'],
      ['Total de Questões', statistics.totalQuestions.toString()],
      ['Total de Sessões', statistics.totalSessions.toString()],
      ['Alunos Únicos', statistics.uniqueStudents.toString()],
      ['Pontuação Média', statistics.averageScore.toFixed(2)],
      ['Taxa de Conclusão', `${statistics.completionRate.toFixed(2)}%`],
      ['Sessões Ativas', statistics.activeSessions.toString()],
      ['Questões Fáceis', statistics.questionsEasy.toString()],
      ['Questões Médias', statistics.questionsMedium.toString()],
      ['Questões Difíceis', statistics.questionsHard.toString()],
      [''],
      ['Sessões Recentes'],
      ['Aluno', 'Tópico', 'Pontuação', 'Data', 'Status'],
      ...statistics.recentSessions.map(session => [
        session.student_name || 'N/A',
        session.topic || 'N/A',
        session.score?.toString() || 'N/A',
        new Date(session.created_at).toLocaleDateString('pt-BR'),
        session.score !== null ? 'Completo' : 'Em andamento'
      ])
    ];

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `dashboard-professor-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Exportação realizada",
      description: "Dados do dashboard foram exportados com sucesso!",
    });
  }, [statistics, toast]);

  // Filter configuration for search
  const filterGroups = useMemo(() => [
    {
      id: 'status',
      label: 'Status',
      options: [
        { id: 'completed', label: 'Completos', value: 'completed' },
        { id: 'in-progress', label: 'Em Andamento', value: 'in-progress' },
        { id: 'abandoned', label: 'Abandonados', value: 'abandoned' }
      ],
      multiSelect: true
    },
    {
      id: 'difficulty',
      label: 'Dificuldade',
      options: [
        { id: 'easy', label: 'Fácil', value: 'easy', color: 'green' },
        { id: 'medium', label: 'Médio', value: 'medium', color: 'yellow' },
        { id: 'hard', label: 'Difícil', value: 'hard', color: 'red' }
      ],
      multiSelect: true
    },
    {
      id: 'score',
      label: 'Pontuação',
      options: [
        { id: 'high', label: 'Alta (80%+)', value: 'high', color: 'green' },
        { id: 'medium', label: 'Média (60-79%)', value: 'medium', color: 'yellow' },
        { id: 'low', label: 'Baixa (<60%)', value: 'low', color: 'red' }
      ],
      multiSelect: true
    }
  ], []);

  // Filtered sessions based on search and filters
  const filteredSessions = useMemo(() => {
    if (!statistics?.recentSessions) return [];
    
    let filtered = statistics.recentSessions;
    
    if (searchTerm) {
      filtered = filtered.filter(session => 
        session.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.topic?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply filters
    Object.entries(selectedFilters).forEach(([groupId, values]) => {
      if (values.length > 0) {
        if (groupId === 'status') {
          filtered = filtered.filter(session => {
            const status = session.score !== null ? 'completed' : 
                          session.score === null ? 'in-progress' : 'abandoned';
            return values.includes(status);
          });
        } else if (groupId === 'score') {
          filtered = filtered.filter(session => {
            if (session.score === null) return false;
            const scorePercentage = (session.score / 100) * 100;
            return values.some(value => {
              switch (value) {
                case 'high': return scorePercentage >= 80;
                case 'medium': return scorePercentage >= 60 && scorePercentage < 80;
                case 'low': return scorePercentage < 60;
                default: return false;
              }
            });
          });
        }
      }
    });
    
    return filtered;
  }, [statistics?.recentSessions, searchTerm, selectedFilters]);

  if (overviewLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Brain className="h-12 w-12 animate-spin mx-auto text-primary" />
          <p className="text-lg font-medium">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  if (overviewError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <Card className="p-8 max-w-md text-center">
          <p className="text-red-600 mb-4">Erro ao carregar dashboard</p>
          <Button onClick={refreshOverviewData} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Tentar novamente
          </Button>
        </Card>
      </div>
    );
  }

  // Default stats for when data is not loaded yet
  const defaultStats: EnhancedStatistics = {
    totalQuestions: 0,
    totalSessions: 0,
    uniqueStudents: 0,
    averageScore: 0,
    questionsEasy: 0,
    questionsMedium: 0,
    questionsHard: 0,
    completionRate: 0,
    activeSessions: 0,
    topicsDistribution: [],
    recentSessions: [],
    weeklyProgress: [0, 0, 0, 0, 0, 0, 0]
  };

  const stats = statistics || defaultStats;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <Card className="p-6 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Dashboard do Professor
                </h1>
                <p className="text-muted-foreground mt-1">
                  Olá, {user.user_metadata?.name || user.email}! Bem-vindo ao sistema inteligente.
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Button 
                onClick={refreshOverviewData}
                variant="outline" 
                size="sm"
                className="hover:bg-primary/5"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Atualizar
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="hover:bg-primary/5"
                onClick={handleExportCSV}
                disabled={!statistics}
              >
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </Button>
              <Button variant="outline" size="sm" asChild className="hover:bg-primary/5">
                <Link to="/showcase">
                  <Eye className="h-4 w-4 mr-2" />
                  Showcase
                </Link>
              </Button>
              <LogoutButton />
            </div>
          </div>
        </Card>

        {/* Tabs Navigation */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-6 bg-white/80 backdrop-blur-sm shadow-lg">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Visão Geral
            </TabsTrigger>
            <TabsTrigger value="classes" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Turmas
            </TabsTrigger>
            <TabsTrigger value="quizzes" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Quizzes
            </TabsTrigger>
            <TabsTrigger value="questions" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              Questões
            </TabsTrigger>
            <TabsTrigger value="sessions" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Sessões
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Usuários
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Metrics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Total de Questões"
                value={stats.totalQuestions}
                description="No banco de questões"
                icon={Brain}
                trend={{ value: 12, label: "este mês", isPositive: true }}
                className="hover:shadow-xl transition-all duration-300"
              >
                <MiniBarChart
                  data={[
                    { label: "Fácil", value: stats.questionsEasy, color: "bg-green-500" },
                    { label: "Médio", value: stats.questionsMedium, color: "bg-yellow-500" },
                    { label: "Difícil", value: stats.questionsHard, color: "bg-red-500" }
                  ]}
                />
              </MetricCard>

              <MetricCard
                title="Sessões Totais"
                value={stats.totalSessions}
                description="Quizzes realizados"
                icon={Activity}
                trend={{ value: 8, label: "esta semana", isPositive: true }}
                className="hover:shadow-xl transition-all duration-300"
              >
                <MiniLineChart
                  data={stats.weeklyProgress}
                  color="bg-blue-500"
                />
              </MetricCard>

              <MetricCard
                title="Alunos Únicos"
                value={stats.uniqueStudents}
                description="Participantes ativos"
                icon={Users}
                trend={{ value: 5, label: "novos alunos", isPositive: true }}
                className="hover:shadow-xl transition-all duration-300"
              />

              <MetricCard
                title="Pontuação Média"
                value={`${stats.averageScore.toFixed(1)}%`}
                description="Performance geral"
                icon={Target}
                trend={{ value: 3, label: "pontos acima", isPositive: true }}
                className="hover:shadow-xl transition-all duration-300"
              />
            </div>

            {/* Progress Rings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Distribuição de Dificuldade</h3>
                  <Brain className="h-5 w-5 text-muted-foreground" />
                </div>
                
                <div className="flex items-center justify-center mb-4">
                  <MultiProgressRing
                    segments={[
                      { value: stats.questionsEasy, color: 'success', label: 'Fácil' },
                      { value: stats.questionsMedium, color: 'warning', label: 'Médio' },
                      { value: stats.questionsHard, color: 'danger', label: 'Difícil' }
                    ]}
                    max={stats.totalQuestions || 1}
                    size="lg"
                    showLabels={true}
                  />
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-green-600">Fácil</span>
                    <span className="font-medium">{stats.questionsEasy}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-yellow-600">Médio</span>
                    <span className="font-medium">{stats.questionsMedium}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-red-600">Difícil</span>
                    <span className="font-medium">{stats.questionsHard}</span>
                  </div>
                </div>
              </Card>

              <Card className="p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Sessões Ativas</h3>
                  <Activity className="h-5 w-5 text-muted-foreground" />
                </div>
                
                <div className="flex items-center justify-center mb-4">
                  <ProgressRing
                    value={stats.activeSessions}
                    max={Math.max(stats.totalSessions, 1)}
                    size="lg"
                    color="primary"
                    label={`${stats.activeSessions} ativas`}
                  />
                </div>
                
                <p className="text-center text-sm text-muted-foreground">
                  {stats.activeSessions > 0 ? 'Sessões em andamento' : 'Nenhuma sessão ativa'}
                </p>
              </Card>

              <Card className="p-6 shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Taxa de Conclusão</h3>
                  <Award className="h-5 w-5 text-muted-foreground" />
                </div>
                
                <div className="flex items-center justify-center mb-4">
                  <ProgressRing
                    value={stats.completionRate}
                    max={100}
                    size="lg"
                    color={stats.completionRate > 80 ? 'success' : stats.completionRate > 60 ? 'warning' : 'danger'}
                    label={`${stats.completionRate.toFixed(1)}%`}
                  />
                </div>
                
                <p className="text-center text-sm text-muted-foreground mt-4">
                  {stats.completionRate > 80 ? 'Excelente!' : 
                   stats.completionRate > 60 ? 'Bom' : 'Precisa melhorar'}
                </p>
              </Card>
            </div>

            {/* Topics Distribution */}
            <Card className="p-6 shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Tópicos Populares</h3>
                <BarChart3 className="h-5 w-5 text-muted-foreground" />
              </div>
              
              <div className="space-y-3">
                {stats.topicsDistribution.slice(0, 4).map((topic, index) => (
                  <div key={topic.topic} className="flex items-center justify-between">
                    <span className="text-sm truncate flex-1">{topic.topic}</span>
                    <div className="flex items-center gap-2 ml-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: topic.color }}
                      />
                      <span className="text-sm font-medium">{topic.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Recent Sessions Timeline */}
            <Card className="p-6 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold">Sessões Recentes</h3>
                <Button variant="outline" size="sm">
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Todas
                </Button>
              </div>

              {/* Search and Filters */}
              <div className="mb-6">
                <SearchBar
                  placeholder="Buscar por aluno ou tópico..."
                  value={searchTerm}
                  onValueChange={setSearchTerm}
                  filterGroups={filterGroups}
                  selectedFilters={selectedFilters}
                  onFiltersChange={setSelectedFilters}
                  size="md"
                />
              </div>

              {/* Timeline */}
              <div className="max-h-96 overflow-y-auto">
                <Timeline>
                  {filteredSessions.map((session, index) => (
                    <TimelineItem
                      key={session.id}
                      title={`Quiz: ${session.topic || 'Tópico não especificado'}`}
                      description={`${session.total_questions || 0} questões respondidas`}
                      timestamp={session.created_at}
                      user={{
                        name: session.student_name,
                        email: session.student_email,
                        role: 'student'
                      }}
                      status={session.score !== null ? 'completed' : 'in-progress'}
                      score={session.score || 0}
                      maxScore={100}
                      duration={session.duration || 'N/A'}
                      onClick={() => {
                        toast({
                          title: "Detalhes da Sessão",
                          description: "Abrindo detalhes...",
                        });
                      }}
                    />
                  ))}
                </Timeline>
              </div>

              {filteredSessions.length === 0 && (
                <div className="text-center py-8">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">
                    {searchTerm || Object.keys(selectedFilters).length > 0 
                      ? "Nenhuma sessão encontrada com os filtros aplicados."
                      : "Nenhuma sessão recente encontrada."
                    }
                  </p>
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="classes" className="space-y-6">
            {loadingStates.classes ? (
              <Card className="p-6 shadow-lg">
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mr-3" />
                  <span>Carregando turmas...</span>
                </div>
              </Card>
            ) : (
              <Card className="p-6 shadow-lg">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold">Minhas Turmas</h3>
                  <Button className="bg-primary hover:bg-primary/90">
                    <Plus className="h-4 w-4 mr-2" />
                    Nova Turma
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {classes.map((classItem) => (
                    <Card key={classItem.id} className="p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-lg">{classItem.name}</h4>
                          <p className="text-sm text-muted-foreground">{classItem.description}</p>
                        </div>
                        <Badge variant="secondary">{classItem.code}</Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>{classItem.member_count || 0} alunos</span>
                        <span>{new Date(classItem.created_at).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </Card>
                  ))}
                  
                  {classes.length === 0 && (
                    <div className="col-span-full text-center py-8">
                      <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">Nenhuma turma criada ainda.</p>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="quizzes" className="space-y-6">
            {loadingStates.quizzes ? (
              <Card className="p-6 shadow-lg">
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mr-3" />
                  <span>Carregando quizzes...</span>
                </div>
              </Card>
            ) : (
              <Card className="p-6 shadow-lg">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold">Quizzes Pré-configurados</h3>
                  <Button className="bg-primary hover:bg-primary/90">
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Quiz
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {quizzes.map((quiz) => (
                    <Card key={quiz.id} className="p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-lg">{quiz.title}</h4>
                          <p className="text-sm text-muted-foreground">{quiz.topic}</p>
                        </div>
                        <DifficultyBadge difficulty={quiz.difficulty} />
                      </div>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>{quiz.question_count} questões</span>
                        <span>{new Date(quiz.created_at).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </Card>
                  ))}
                  
                  {quizzes.length === 0 && (
                    <div className="col-span-full text-center py-8">
                      <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">Nenhum quiz criado ainda.</p>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="questions" className="space-y-6">
            <QuestionBankViewer />
          </TabsContent>

          <TabsContent value="sessions" className="space-y-6">
            {loadingStates.sessions ? (
              <Card className="p-6 shadow-lg">
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mr-3" />
                  <span>Carregando sessões...</span>
                </div>
              </Card>
            ) : (
              <SessionHistory />
            )}
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <UserManagement currentUser={user} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
});

EnhancedTeacherDashboard.displayName = "EnhancedTeacherDashboard";
