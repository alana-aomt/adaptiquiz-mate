import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { MetricCard, MiniLineChart } from "@/components/ui/metric-card";
import { UserAvatar } from "@/components/ui/user-avatar";
import { ProgressRing } from "@/components/ui/progress-ring";
import { StatusBadge, DifficultyBadge, QuizStatusBadge } from "@/components/ui/status-badge";
import { QuickSearch } from "@/components/ui/search-bar";
import { Timeline, TimelineItem, CompactTimelineItem } from "@/components/ui/timeline-item";
import { LogoutButton } from "@/components/LogoutButton";
import { QuizSessionHistory } from "@/components/QuizSessionHistory";
import { Link } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { SupabaseService, Class, PreConfiguredQuiz, StudentSession } from "@/services/supabase";
import {
  Brain,
  Users,
  BookOpen,
  Plus,
  Play,
  Clock,
  Target,
  GraduationCap,
  Trophy,
  TrendingUp,
  Activity,
  Star,
  Zap,
  CheckCircle,
  PlayCircle,
  X,
  RotateCcw,
  History
} from "lucide-react";

interface EnhancedStudentDashboardProps {
  user: any;
  onLogout: () => void;
  onStartQuiz: (quiz: PreConfiguredQuiz) => void;
}

type QuizWithClassInfo = PreConfiguredQuiz & { 
  className?: string; 
  classCode?: string;
};

interface StudentStats {
  totalQuizzesCompleted: number;
  averageScore: number;
  totalClasses: number;
  weeklyProgress: number[];
  favoriteTopics: string[];
  currentStreak: number;
  timeSpentLearning: string;
}

export const EnhancedStudentDashboard = React.memo(({ user, onLogout, onStartQuiz }: EnhancedStudentDashboardProps) => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [quizzes, setQuizzes] = useState<QuizWithClassInfo[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<Record<number, { attemptsUsed: number; maxAttempts: number; canAttempt: boolean }>>({});
  const [studentStats, setStudentStats] = useState<StudentStats>({
    totalQuizzesCompleted: 0,
    averageScore: 0,
    totalClasses: 0,
    weeklyProgress: [0, 0, 0, 0, 0, 0, 0],
    favoriteTopics: [],
    currentStreak: 0,
    timeSpentLearning: "0h"
  });
  const [classCode, setClassCode] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [cardViewMode, setCardViewMode] = useState<Record<number, 'details' | 'sessions'>>({});
  const [quizSessions, setQuizSessions] = useState<Record<number, StudentSession[]>>({});
  const [loadingSessions, setLoadingSessions] = useState<Record<number, boolean>>({});
  const [isJoiningClass, setIsJoiningClass] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!hasLoaded) {
      loadStudentData();
    }
  }, [hasLoaded]);

  const loadStudentData = async () => {
    setIsLoading(true);
    try {
      // Load student classes
      const { data: studentClasses, error: classesError } = await SupabaseService.getStudentClasses(user.id);
      
      if (classesError) {
        console.error('Erro ao carregar turmas:', classesError);
        return;
      }

      const classList = studentClasses?.map((sc: any) => sc.classes).filter(Boolean) || [];
      setClasses(classList);

      // Load only ACTIVE quizzes from all classes with class information
      const allQuizzes: QuizWithClassInfo[] = [];
      for (const classItem of classList) {
        const { data: classQuizzes } = await SupabaseService.getActiveClassQuizzes(classItem.id);
        if (classQuizzes) {
          const quizzesWithClassInfo = classQuizzes.map(quiz => ({
            ...quiz,
            className: classItem.name,
            classCode: classItem.code
          }));
          allQuizzes.push(...quizzesWithClassInfo);
        }
      }
      setQuizzes(allQuizzes);

      // Carregar informações de tentativas para todos os quizzes
      if (allQuizzes.length > 0) {
        const quizIds = allQuizzes.map(quiz => quiz.id!);
        const attemptsInfo = await SupabaseService.getStudentQuizAttempts(user.id, quizIds);
        setQuizAttempts(attemptsInfo);
      }

      // Load real student statistics from Supabase
      const realStats = await SupabaseService.getStudentStats(user.id);
      setStudentStats({
        ...realStats,
        totalClasses: classList.length
      });

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar dados. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      setHasLoaded(true);
    }
  };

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

      // Check if already in class
      const alreadyInClass = classes.some(c => c.id === classData.id);
      if (alreadyInClass) {
        toast({
          title: "Aviso",
          description: "Você já está nesta turma.",
          variant: "destructive"
        });
        return;
      }

      // Join class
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
      loadStudentData();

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

  // Filter quizzes based on search
  const filteredQuizzes = useMemo(() => {
    if (!searchTerm) return quizzes;
    
    return quizzes.filter(quiz => 
      quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quiz.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quiz.className?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [quizzes, searchTerm]);

  const getDifficultyColor = useCallback((difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }, []);

  // Ensure we have safe data to render
  const safeClasses = classes || [];
  const safeQuizzes = quizzes || [];
  const safeFilteredQuizzes = filteredQuizzes || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Brain className="h-12 w-12 animate-spin mx-auto text-primary" />
          <p className="text-lg font-medium">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <Card className="p-6 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Dashboard do Aluno
                </h1>
                <p className="text-muted-foreground mt-1">
                  Olá, {user.user_metadata?.name || user.email}! Continue aprendendo.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <LogoutButton />
            </div>
          </div>
        </Card>

        {/* Student Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Quizzes Completos"
            value={studentStats.totalQuizzesCompleted}
            description="Total realizados"
            icon={CheckCircle}
            trend={{ value: 15, label: "este mês", isPositive: true }}
            className="hover:shadow-xl transition-all duration-300"
          />

          <MetricCard
            title="Pontuação Média"
            value={`${studentStats.averageScore}%`}
            description="Performance geral"
            icon={Trophy}
            trend={{ 
              value: studentStats.averageScore > 75 ? 8 : -3, 
              label: "vs. último mês", 
              isPositive: studentStats.averageScore > 75 
            }}
            className="hover:shadow-xl transition-all duration-300"
          >
            <ProgressRing
              value={studentStats.averageScore}
              max={100}
              size="sm"
              color={studentStats.averageScore > 80 ? 'success' : studentStats.averageScore > 60 ? 'warning' : 'danger'}
              showLabel={false}
            />
          </MetricCard>

          <MetricCard
            title="Sequência Atual"
            value={studentStats.currentStreak}
            description="Dias consecutivos"
            icon={Zap}
            className="hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(studentStats.currentStreak, 7) }, (_, i) => (
                <Star key={i} className="h-3 w-3 text-yellow-500 fill-current" />
              ))}
            </div>
          </MetricCard>

          <MetricCard
            title="Tempo de Estudo"
            value={studentStats.timeSpentLearning}
            description="Esta semana"
            icon={Clock}
            className="hover:shadow-xl transition-all duration-300"
          >
            <MiniLineChart data={studentStats.weeklyProgress} />
          </MetricCard>
        </div>

        {/* Join Class Section */}
        <Card className="p-6 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Plus className="h-5 w-5 text-primary" />
            </div>
            <h2 className="text-xl font-semibold">Entrar em uma Turma</h2>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="classCode" className="text-sm font-medium">Código da Turma</Label>
              <Input
                id="classCode"
                placeholder="Digite o código da turma (ex: ABC123)"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                className="mt-2"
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

        {/* My Classes */}
        {classes.length > 0 && (
          <Card className="p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold">Minhas Turmas</h2>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {classes.map((classItem) => (
                <Card key={classItem.id} className="p-4 hover:shadow-lg hover:border-primary/30 hover:bg-primary/5 transition-all duration-300 border-l-4 border-l-blue-500">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-lg">{classItem.name}</h3>
                    <StatusBadge variant="active" size="sm" text="Ativa" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    {classItem.description || "Sem descrição"}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Turma ativa</span>
                    </div>
                    <Button variant="outline" size="sm">
                      Ver Detalhes
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        )}

        {/* Available Quizzes */}
        <Card className="p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <BookOpen className="h-5 w-5 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold">Quizzes Disponíveis</h2>
            </div>

            <QuickSearch
              placeholder="Buscar quizzes..."
              value={searchTerm}
              onValueChange={setSearchTerm}
              size="sm"
            />
          </div>
          
          {filteredQuizzes.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredQuizzes.map((quiz) => (
                <Card key={quiz.id} className="p-5 hover:shadow-xl hover:border-primary/30 hover:bg-gradient-to-br hover:from-primary/5 hover:to-primary/10 transition-all duration-300 border border-transparent bg-gradient-to-br from-white to-gray-50">
                  {/* Layout simplificado para alunos */}
                  <div className="space-y-4">
                    {/* Título do Quiz */}
                    <div>
                      <h3 className="font-semibold text-lg leading-tight mb-1">{quiz.title}</h3>
                      {/* Nome da Turma */}
                      {quiz.className && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Users className="h-4 w-4 text-primary" />
                          <span>{quiz.className}</span>
                        </div>
                      )}
                    </div>

                    {/* Informações Essenciais */}
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <BookOpen className="h-4 w-4" />
                        <span>{quiz.question_count} questões</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="h-4 w-4" />
                        <span>~{Math.ceil(quiz.question_count * 1.5)} min</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DifficultyBadge difficulty={quiz.difficulty as 'easy' | 'medium' | 'hard'} />
                      </div>
                      {quizAttempts[quiz.id!] && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Target className="h-4 w-4" />
                          <span>{quizAttempts[quiz.id!].attemptsUsed}/{quizAttempts[quiz.id!].maxAttempts} tentativas</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Botão de Ação */}
                    {quizAttempts[quiz.id!] && !quizAttempts[quiz.id!].canAttempt ? (
                      <Button
                        disabled
                        className="w-full bg-gray-400 border-0 text-white cursor-not-allowed"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Tentativas Esgotadas
                      </Button>
                    ) : (
                      <Button
                        onClick={() => onStartQuiz(quiz)}
                        className="w-full bg-gradient-to-r from-green-500 to-blue-500 border-0 text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
                      >
                        <PlayCircle className="h-4 w-4 mr-2" />
                        Iniciar Quiz
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">
                {searchTerm ? "Nenhum quiz encontrado" : "Nenhum Quiz Disponível"}
              </h3>
              <p className="text-muted-foreground">
                {searchTerm 
                  ? "Tente ajustar sua busca ou limpar os filtros."
                  : "Entre em uma turma para ver os quizzes disponíveis."
                }
              </p>
              {searchTerm && (
                <Button 
                  variant="outline" 
                  onClick={() => setSearchTerm("")}
                  className="mt-4"
                >
                  Limpar Busca
                </Button>
              )}
            </div>
          )}
        </Card>

        {/* Learning Progress */}
        {studentStats.favoriteTopics.length > 0 && (
          <Card className="p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
              <h2 className="text-xl font-semibold">Seu Progresso</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium mb-3">Tópicos Favoritos</h3>
                <div className="space-y-2">
                  {studentStats.favoriteTopics.map((topic, index) => (
                    <div key={topic} className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-purple-500" />
                      <span className="text-sm">{topic}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="font-medium mb-3">Progresso Semanal</h3>
                <div className="h-32">
                  <MiniLineChart data={studentStats.weeklyProgress} />
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
});

EnhancedStudentDashboard.displayName = "EnhancedStudentDashboard";