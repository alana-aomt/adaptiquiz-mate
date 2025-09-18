import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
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
  Edit,
  Trash2,
  Save
} from "lucide-react";
import { SupabaseService, StudentSession, Class, PreConfiguredQuiz, ClassMember } from "@/services/supabase";
import { useToast } from "@/hooks/use-toast";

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
  const [classes, setClasses] = useState<Class[]>([]);
  const [classMembers, setClassMembers] = useState<ClassMember[]>([]);
  const [quizzes, setQuizzes] = useState<PreConfiguredQuiz[]>([]);
  const [activeTab, setActiveTab] = useState("overview");
  
  // Estados para edição de turmas
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [editClassForm, setEditClassForm] = useState({
    name: '',
    description: ''
  });
  const [isEditingClass, setIsEditingClass] = useState(false);
  const [isDeletingClass, setIsDeletingClass] = useState(false);
  
  // Estados para edição de quizzes
  const [editingQuiz, setEditingQuiz] = useState<PreConfiguredQuiz | null>(null);
  const [editQuizForm, setEditQuizForm] = useState({
    title: '',
    topic: '',
    question_count: 5,
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
    max_attempts: 1,
    start_date: '',
    end_date: '',
    status: 'draft' as 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled'
  });
  const [isEditingQuiz, setIsEditingQuiz] = useState(false);
  const [isDeletingQuiz, setIsDeletingQuiz] = useState(false);
  const [isCreatingQuiz, setIsCreatingQuiz] = useState(false);
  const [createQuizForm, setCreateQuizForm] = useState({
    title: '',
    topic: '',
    question_count: 5,
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
    max_attempts: 1,
    start_date: '',
    end_date: '',
    status: 'draft' as 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled'
  });
  const { toast } = useToast();

  // Função para calcular progresso semanal baseado em dados reais
  const calculateWeeklyProgress = (sessions: any[]) => {
    const now = new Date();
    const weekProgress = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const daySessions = sessions.filter(session => {
        const sessionDate = new Date(session.created_at);
        return sessionDate >= date && sessionDate < nextDate;
      });
      
      const completedSessions = daySessions.filter(s => s.score !== null);
      const completionRate = daySessions.length > 0 
        ? (completedSessions.length / daySessions.length) * 100 
        : 0;
      
      weekProgress.push(Math.round(completionRate));
    }
    
    return weekProgress;
  };


  const [statistics, setStatistics] = useState<EnhancedStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  const loadEnhancedData = useCallback(async (): Promise<EnhancedStatistics> => {
    try {
      // Parallel data loading for better performance
      const [
        { data: sessions },
        { data: questionsData },
        { data: classesData }
      ] = await Promise.all([
        SupabaseService.getRecentSessions(100), // Get recent sessions for all teachers
        SupabaseService.getAllQuestions(), // Get all questions from question bank
        SupabaseService.getTeacherClasses(user.id)
      ]);

      const sessionsData = sessions || [];
      const questions = questionsData || [];
      const classesList = classesData || [];

      // Get quizzes for all classes
      const quizzesPromises = classesList.map(classItem => 
        SupabaseService.getClassQuizzes(classItem.id)
      );
      const quizzesResults = await Promise.all(quizzesPromises);
      const quizzesList = quizzesResults.flatMap(result => result.data || []);

      // Update state
      setClasses(classesList);
      setQuizzes(quizzesList);
      
      // Calculate statistics
      const totalSessions = sessionsData.length;
      const uniqueStudents = new Set(sessionsData.map(s => s.student_id)).size;
      const completedSessions = sessionsData.filter(s => s.score !== null);
      const averageScore = completedSessions.length > 0 
        ? completedSessions.reduce((sum, s) => sum + (s.score || 0), 0) / completedSessions.length 
        : 0;

      // Question difficulty distribution
      const questionsEasy = questions.filter(q => q.difficulty === 'easy').length;
      const questionsMedium = questions.filter(q => q.difficulty === 'medium').length;
      const questionsHard = questions.filter(q => q.difficulty === 'hard').length;

      // Completion rate
      const completionRate = totalSessions > 0 ? (completedSessions.length / totalSessions) * 100 : 0;

      // Active sessions (last 24 hours)
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const activeSessions = sessionsData.filter(s => 
        new Date(s.created_at) > yesterday
      ).length;

      // Topics distribution
      const topicCounts = sessionsData.reduce((acc, session) => {
        acc[session.topic] = (acc[session.topic] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
      const topicsDistribution = Object.entries(topicCounts)
        .map(([topic, count], index) => ({
          topic,
          count,
          color: colors[index % colors.length]
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

      // Weekly progress (calculate from real data)
      const weeklyProgress = calculateWeeklyProgress(sessionsData);

      // Recent sessions (last 10)
      const recentSessions = sessionsData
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
      console.error('Error loading enhanced dashboard data:', error);
      throw error;
    }
  }, [user.id]);

  // Carregar dados apenas uma vez
  useEffect(() => {
    if (!hasLoaded) {
      setLoading(true);
      loadEnhancedData()
        .then(data => {
          setStatistics(data);
          setHasLoaded(true);
        })
        .catch(err => {
          setError(err.message);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [hasLoaded, loadEnhancedData]);

  // Funções para editar turmas
  const handleEditClass = useCallback((classItem: Class) => {
    setEditingClass(classItem);
    setEditClassForm({
      name: classItem.name,
      description: classItem.description || ''
    });
    setIsEditingClass(true);
  }, []);

  const handleUpdateClass = useCallback(async () => {
    if (!editingClass) return;

    try {
      const { error } = await SupabaseService.updateClass(
        editingClass.id,
        editClassForm.name,
        editClassForm.description
      );

      if (error) {
        throw error;
      }

      // Atualizar a lista de turmas
      setClasses(prev => prev.map(c => 
        c.id === editingClass.id 
          ? { ...c, name: editClassForm.name, description: editClassForm.description }
          : c
      ));

      setIsEditingClass(false);
      setEditingClass(null);
      setEditClassForm({ name: '', description: '' });

      toast({
        title: "Turma atualizada",
        description: "As informações da turma foram atualizadas com sucesso!",
      });
    } catch (error) {
      console.error('Erro ao atualizar turma:', error);
      toast({
        title: "Erro ao atualizar turma",
        description: "Não foi possível atualizar a turma. Tente novamente.",
        variant: "destructive",
      });
    }
  }, [editingClass, editClassForm, toast]);

  const handleDeleteClass = useCallback(async (classId: number) => {
    if (!confirm('Tem certeza que deseja deletar esta turma? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      setIsDeletingClass(true);
      const { error } = await SupabaseService.deleteClass(classId);

      if (error) {
        throw error;
      }

      // Remover da lista de turmas
      setClasses(prev => prev.filter(c => c.id !== classId));

      toast({
        title: "Turma deletada",
        description: "A turma foi deletada com sucesso!",
      });
    } catch (error) {
      console.error('Erro ao deletar turma:', error);
      toast({
        title: "Erro ao deletar turma",
        description: "Não foi possível deletar a turma. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsDeletingClass(false);
    }
  }, [toast]);

  const handleCancelEdit = useCallback(() => {
    setIsEditingClass(false);
    setEditingClass(null);
    setEditClassForm({ name: '', description: '' });
  }, []);

  // Funções para editar quizzes
  const handleEditQuiz = useCallback((quiz: PreConfiguredQuiz) => {
    setEditingQuiz(quiz);
    setEditQuizForm({
      title: quiz.title,
      topic: quiz.topic,
      question_count: quiz.question_count,
      difficulty: quiz.difficulty,
      max_attempts: quiz.max_attempts || 1,
      start_date: quiz.start_date || '',
      end_date: quiz.end_date || '',
      status: quiz.status
    });
    setIsEditingQuiz(true);
  }, []);

  const handleUpdateQuiz = useCallback(async () => {
    if (!editingQuiz) return;

    try {
      const { error } = await SupabaseService.updatePreConfiguredQuiz(editingQuiz.id!, {
        title: editQuizForm.title,
        topic: editQuizForm.topic,
        question_count: editQuizForm.question_count,
        difficulty: editQuizForm.difficulty,
        max_attempts: editQuizForm.max_attempts,
        start_date: editQuizForm.start_date || null,
        end_date: editQuizForm.end_date || null,
        status: editQuizForm.status
      });

      if (error) {
        throw error;
      }

      // Atualizar a lista de quizzes
      setQuizzes(prev => prev.map(q => 
        q.id === editingQuiz.id 
          ? { 
              ...q, 
              title: editQuizForm.title,
              topic: editQuizForm.topic,
              question_count: editQuizForm.question_count,
              difficulty: editQuizForm.difficulty,
              start_date: editQuizForm.start_date,
              end_date: editQuizForm.end_date,
              status: editQuizForm.status
            }
          : q
      ));

      setIsEditingQuiz(false);
      setEditingQuiz(null);
      setEditQuizForm({
        title: '',
        topic: '',
        question_count: 5,
        difficulty: 'medium',
        start_date: '',
        end_date: '',
        status: 'draft'
      });

      toast({
        title: "Quiz atualizado",
        description: "As informações do quiz foram atualizadas com sucesso!",
      });
    } catch (error) {
      console.error('Erro ao atualizar quiz:', error);
      toast({
        title: "Erro ao atualizar quiz",
        description: "Não foi possível atualizar o quiz. Tente novamente.",
        variant: "destructive",
      });
    }
  }, [editingQuiz, editQuizForm, toast]);

  const handleDeleteQuiz = useCallback(async (quizId: number) => {
    if (!confirm('Tem certeza que deseja deletar este quiz? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      setIsDeletingQuiz(true);
      const { error } = await SupabaseService.deletePreConfiguredQuiz(quizId);

      if (error) {
        throw error;
      }

      // Remover da lista de quizzes
      setQuizzes(prev => prev.filter(q => q.id !== quizId));

      toast({
        title: "Quiz deletado",
        description: "O quiz foi deletado com sucesso!",
      });
    } catch (error) {
      console.error('Erro ao deletar quiz:', error);
      toast({
        title: "Erro ao deletar quiz",
        description: "Não foi possível deletar o quiz. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsDeletingQuiz(false);
    }
  }, [toast]);

  const handleCancelEditQuiz = useCallback(() => {
    setIsEditingQuiz(false);
    setEditingQuiz(null);
    setEditQuizForm({
      title: '',
      topic: '',
      question_count: 5,
      difficulty: 'medium',
      start_date: '',
      end_date: '',
      status: 'draft'
    });
  }, []);

  // Funções para criar quiz
  const handleCreateQuiz = useCallback(() => {
    setIsCreatingQuiz(true);
    setCreateQuizForm({
      title: '',
      topic: '',
      question_count: 5,
      difficulty: 'medium',
      max_attempts: 1,
      start_date: '',
      end_date: '',
      status: 'draft'
    });
  }, []);

  const handleSaveQuiz = useCallback(async () => {
    if (!createQuizForm.title.trim() || !createQuizForm.topic.trim()) {
      toast({
        title: "Erro",
        description: "Título e tópico são obrigatórios!",
        variant: "destructive",
      });
      return;
    }

    try {
      // Para criar um quiz, precisamos de uma classe
      if (classes.length === 0) {
        toast({
          title: "Erro",
          description: "Você precisa criar uma turma primeiro!",
          variant: "destructive",
        });
        return;
      }

      const { data, error } = await SupabaseService.createPreConfiguredQuiz(
        classes[0].id!, // Usar a primeira turma
        createQuizForm.title,
        createQuizForm.topic,
        createQuizForm.question_count,
        createQuizForm.difficulty,
        createQuizForm.max_attempts,
        createQuizForm.start_date || undefined,
        createQuizForm.end_date || undefined,
        createQuizForm.status
      );

      if (error) {
        console.error('Erro ao criar quiz:', error);
        throw new Error(`Erro ao criar quiz: ${error.message}`);
      }

      // Adicionar à lista de quizzes
      if (data) {
        setQuizzes(prev => [data, ...prev]);
      }

      toast({
        title: "Quiz criado",
        description: "O quiz foi criado com sucesso!",
      });

      setIsCreatingQuiz(false);
      setCreateQuizForm({
        title: '',
        topic: '',
        question_count: 5,
        difficulty: 'medium',
        max_attempts: 1,
        start_date: '',
        end_date: '',
        status: 'draft'
      });
    } catch (error) {
      console.error('Erro ao criar quiz:', error);
      toast({
        title: "Erro ao criar quiz",
        description: error instanceof Error ? error.message : "Erro desconhecido",
        variant: "destructive",
      });
    }
  }, [createQuizForm, classes, toast]);

  const handleCancelCreateQuiz = useCallback(() => {
    setIsCreatingQuiz(false);
    setCreateQuizForm({
      title: '',
      topic: '',
      question_count: 5,
      difficulty: 'medium',
      max_attempts: 1,
      start_date: '',
      end_date: '',
      status: 'draft'
    });
  }, []);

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

  useEffect(() => {
    if (!hasLoaded) {
      loadEnhancedData();
    }
  }, [hasLoaded, loadEnhancedData]);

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Brain className="h-12 w-12 animate-spin mx-auto text-primary" />
          <p className="text-lg font-medium">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <Card className="p-8 max-w-md text-center">
          <p className="text-red-600 mb-4">Erro ao carregar dashboard</p>
          <Button onClick={() => loadEnhancedData()} variant="outline">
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
                onClick={() => loadEnhancedData()}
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
            <MiniLineChart data={stats.weeklyProgress} />
          </MetricCard>

          <MetricCard
            title="Alunos Únicos"
            value={stats.uniqueStudents}
            description="Estudantes ativos"
            icon={Users}
            className="hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center gap-2">
              <ProgressRing
                value={stats.activeSessions}
                max={stats.uniqueStudents}
                size="sm"
                color="success"
                showLabel={false}
              />
              <span className="text-sm text-muted-foreground">
                {stats.activeSessions} ativos
              </span>
            </div>
          </MetricCard>

          <MetricCard
            title="Pontuação Média"
            value={`${stats.averageScore.toFixed(1)}%`}
            description="Performance geral"
            icon={Award}
            trend={{ 
              value: stats.averageScore > 70 ? 5 : -2, 
              label: "vs. meta", 
              isPositive: stats.averageScore > 70 
            }}
            className="hover:shadow-xl transition-all duration-300"
          >
            <MultiProgressRing
              segments={[
                { value: stats.averageScore, color: 'primary' },
                { value: 100 - stats.averageScore, color: 'secondary' }
              ]}
              size="sm"
              showLabels={false}
            />
          </MetricCard>
        </div>

        {/* Difficulty Distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Distribuição por Dificuldade</h3>
              <Target className="h-5 w-5 text-muted-foreground" />
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ProgressRing
                    value={stats.questionsEasy}
                    max={stats.totalQuestions}
                    size="sm"
                    color="success"
                    showLabel={false}
                  />
                  <DifficultyBadge difficulty="easy" size="sm" />
                </div>
                <span className="font-medium">{stats.questionsEasy}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ProgressRing
                    value={stats.questionsMedium}
                    max={stats.totalQuestions}
                    size="sm"
                    color="warning"
                    showLabel={false}
                  />
                  <DifficultyBadge difficulty="medium" size="sm" />
                </div>
                <span className="font-medium">{stats.questionsMedium}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ProgressRing
                    value={stats.questionsHard}
                    max={stats.totalQuestions}
                    size="sm"
                    color="danger"
                    showLabel={false}
                  />
                  <DifficultyBadge difficulty="hard" size="sm" />
                </div>
                <span className="font-medium">{stats.questionsHard}</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Taxa de Conclusão</h3>
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
            </div>
            
            <div className="flex items-center justify-center">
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
        </div>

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
                   <Card key={classItem.id} className="p-4 hover:shadow-lg hover:border-primary/30 hover:bg-primary/5 transition-all duration-300">
                     <div className="flex items-start justify-between mb-3">
                       <div className="flex-1">
                         <h4 className="font-semibold text-lg">{classItem.name}</h4>
                         <p className="text-sm text-muted-foreground">{classItem.description}</p>
                       </div>
                       <div className="flex items-center gap-2">
                         <Badge variant="secondary">{classItem.code}</Badge>
                         <div className="flex gap-1">
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => handleEditClass(classItem)}
                             className="h-8 w-8 p-0"
                           >
                             <Edit className="h-4 w-4" />
                           </Button>
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => handleDeleteClass(classItem.id)}
                             disabled={isDeletingClass}
                             className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                           >
                             <Trash2 className="h-4 w-4" />
                           </Button>
                         </div>
                       </div>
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
          </TabsContent>

          <TabsContent value="quizzes" className="space-y-6">
            <Card className="p-6 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold">Quizzes Pré-configurados</h3>
                <Button onClick={handleCreateQuiz} className="bg-primary hover:bg-primary/90">
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Quiz
                </Button>
              </div>
              
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                 {quizzes.map((quiz) => (
                   <Card key={quiz.id} className="p-4 hover:shadow-lg hover:border-primary/30 hover:bg-primary/5 transition-all duration-300">
                     <div className="flex items-start justify-between mb-3">
                       <div className="flex-1">
                         <h4 className="font-semibold text-lg">{quiz.title}</h4>
                         <p className="text-sm text-muted-foreground">{quiz.topic}</p>
                       </div>
                       <div className="flex items-center gap-2">
                         <DifficultyBadge difficulty={quiz.difficulty} />
                         <div className="flex gap-1">
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => handleEditQuiz(quiz)}
                             className="h-8 w-8 p-0"
                           >
                             <Edit className="h-4 w-4" />
                           </Button>
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => handleDeleteQuiz(quiz.id!)}
                             disabled={isDeletingQuiz}
                             className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                           >
                             <Trash2 className="h-4 w-4" />
                           </Button>
                         </div>
                       </div>
                     </div>
                     
                     <div className="space-y-2 mb-3">
                       <div className="flex items-center justify-between text-sm">
                         <span className="text-muted-foreground">Status:</span>
                         <Badge variant={
                           quiz.status === 'active' ? 'default' :
                           quiz.status === 'scheduled' ? 'secondary' :
                           quiz.status === 'completed' ? 'outline' :
                           quiz.status === 'cancelled' ? 'destructive' : 'secondary'
                         }>
                           {quiz.status === 'draft' ? 'Rascunho' :
                            quiz.status === 'scheduled' ? 'Agendado' :
                            quiz.status === 'active' ? 'Ativo' :
                            quiz.status === 'completed' ? 'Concluído' :
                            quiz.status === 'cancelled' ? 'Cancelado' : quiz.status}
                         </Badge>
                       </div>
                       
                       {quiz.start_date && (
                         <div className="flex items-center justify-between text-sm">
                           <span className="text-muted-foreground">Início:</span>
                           <span>{new Date(quiz.start_date).toLocaleDateString('pt-BR')}</span>
                         </div>
                       )}
                       
                       {quiz.end_date && (
                         <div className="flex items-center justify-between text-sm">
                           <span className="text-muted-foreground">Fim:</span>
                           <span>{new Date(quiz.end_date).toLocaleDateString('pt-BR')}</span>
                         </div>
                       )}
                     </div>
                     
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-4">
                      <span>{quiz.question_count} questões</span>
                      <span>{quiz.max_attempts} tentativa{quiz.max_attempts > 1 ? 's' : ''}</span>
                    </div>
                    <span>{new Date(quiz.created_at!).toLocaleDateString('pt-BR')}</span>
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
          </TabsContent>

           <TabsContent value="questions" className="space-y-6">
             <QuestionBankViewer user={user} shouldLoad={activeTab === 'questions'} />
           </TabsContent>

           <TabsContent value="sessions" className="space-y-6">
             <SessionHistory user={user} shouldLoad={activeTab === 'sessions'} />
           </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <UserManagement currentUser={user} />
           </TabsContent>
         </Tabs>

         {/* Modal de Edição de Turma */}
         <Dialog open={isEditingClass} onOpenChange={setIsEditingClass}>
           <DialogContent className="sm:max-w-[425px]">
             <DialogHeader>
               <DialogTitle>Editar Turma</DialogTitle>
             </DialogHeader>
             <div className="grid gap-4 py-4">
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="class-name" className="text-right">
                   Nome
                 </Label>
                 <Input
                   id="class-name"
                   value={editClassForm.name}
                   onChange={(e) => setEditClassForm(prev => ({ ...prev, name: e.target.value }))}
                   className="col-span-3"
                   placeholder="Nome da turma"
                 />
               </div>
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="class-description" className="text-right">
                   Descrição
                 </Label>
                 <Textarea
                   id="class-description"
                   value={editClassForm.description}
                   onChange={(e) => setEditClassForm(prev => ({ ...prev, description: e.target.value }))}
                   className="col-span-3"
                   placeholder="Descrição da turma (opcional)"
                   rows={3}
                 />
               </div>
               {editingClass && (
                 <div className="grid grid-cols-4 items-center gap-4">
                   <Label className="text-right text-sm text-muted-foreground">
                     Código
                   </Label>
                   <div className="col-span-3">
                     <Badge variant="outline" className="font-mono">
                       {editingClass.code}
                     </Badge>
                     <p className="text-xs text-muted-foreground mt-1">
                       Código não pode ser alterado
                     </p>
                   </div>
                 </div>
               )}
             </div>
             <div className="flex justify-end gap-2">
               <Button variant="outline" onClick={handleCancelEdit}>
                 <X className="h-4 w-4 mr-2" />
                 Cancelar
               </Button>
               <Button onClick={handleUpdateClass} disabled={!editClassForm.name.trim()}>
                 <Save className="h-4 w-4 mr-2" />
                 Salvar
               </Button>
             </div>
           </DialogContent>
         </Dialog>

         {/* Modal de Criação de Quiz */}
         <Dialog open={isCreatingQuiz} onOpenChange={setIsCreatingQuiz}>
           <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
             <DialogHeader>
               <DialogTitle>Criar Novo Quiz</DialogTitle>
             </DialogHeader>
             <div className="grid gap-4 py-4">
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="create-quiz-title" className="text-right">
                   Título
                 </Label>
                 <Input
                   id="create-quiz-title"
                   value={createQuizForm.title}
                   onChange={(e) => setCreateQuizForm(prev => ({ ...prev, title: e.target.value }))}
                   className="col-span-3"
                   placeholder="Título do quiz"
                 />
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="create-quiz-topic" className="text-right">
                   Tópico
                 </Label>
                 <Input
                   id="create-quiz-topic"
                   value={createQuizForm.topic}
                   onChange={(e) => setCreateQuizForm(prev => ({ ...prev, topic: e.target.value }))}
                   className="col-span-3"
                   placeholder="Tópico do quiz"
                 />
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="create-quiz-count" className="text-right">
                   Questões
                 </Label>
                 <Input
                   id="create-quiz-count"
                   type="number"
                   min="1"
                   max="20"
                   value={createQuizForm.question_count}
                   onChange={(e) => setCreateQuizForm(prev => ({ ...prev, question_count: parseInt(e.target.value) || 5 }))}
                   className="col-span-3"
                 />
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="create-quiz-difficulty" className="text-right">
                   Dificuldade
                 </Label>
                 <Select
                   value={createQuizForm.difficulty}
                   onValueChange={(value: 'easy' | 'medium' | 'hard') => 
                     setCreateQuizForm(prev => ({ ...prev, difficulty: value }))
                   }
                 >
                   <SelectTrigger className="col-span-3">
                     <SelectValue />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="easy">Fácil</SelectItem>
                     <SelectItem value="medium">Médio</SelectItem>
                     <SelectItem value="hard">Difícil</SelectItem>
                   </SelectContent>
                 </Select>
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="create-quiz-attempts" className="text-right">
                   Tentativas
                 </Label>
                 <Input
                   id="create-quiz-attempts"
                   type="number"
                   min="1"
                   max="10"
                   value={createQuizForm.max_attempts}
                   onChange={(e) => setCreateQuizForm(prev => ({ ...prev, max_attempts: parseInt(e.target.value) || 1 }))}
                   className="col-span-3"
                   placeholder="Número máximo de tentativas"
                 />
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="create-quiz-status" className="text-right">
                   Status
                 </Label>
                 <Select
                   value={createQuizForm.status}
                   onValueChange={(value: 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled') => 
                     setCreateQuizForm(prev => ({ ...prev, status: value }))
                   }
                 >
                   <SelectTrigger className="col-span-3">
                     <SelectValue />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="draft">Rascunho</SelectItem>
                     <SelectItem value="scheduled">Agendado</SelectItem>
                     <SelectItem value="active">Ativo</SelectItem>
                     <SelectItem value="completed">Concluído</SelectItem>
                     <SelectItem value="cancelled">Cancelado</SelectItem>
                   </SelectContent>
                 </Select>
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="create-quiz-start" className="text-right">
                   Data Início
                 </Label>
                 <Input
                   id="create-quiz-start"
                   type="datetime-local"
                   value={createQuizForm.start_date ? new Date(createQuizForm.start_date).toISOString().slice(0, 16) : ''}
                   onChange={(e) => setCreateQuizForm(prev => ({ 
                     ...prev, 
                     start_date: e.target.value ? new Date(e.target.value).toISOString() : ''
                   }))}
                   className="col-span-3"
                 />
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="create-quiz-end" className="text-right">
                   Data Fim
                 </Label>
                 <Input
                   id="create-quiz-end"
                   type="datetime-local"
                   value={createQuizForm.end_date ? new Date(createQuizForm.end_date).toISOString().slice(0, 16) : ''}
                   onChange={(e) => setCreateQuizForm(prev => ({ 
                     ...prev, 
                     end_date: e.target.value ? new Date(e.target.value).toISOString() : ''
                   }))}
                   className="col-span-3"
                 />
               </div>
             </div>
             <div className="flex justify-end gap-2">
               <Button variant="outline" onClick={handleCancelCreateQuiz}>
                 <X className="h-4 w-4 mr-2" />
                 Cancelar
               </Button>
               <Button onClick={handleSaveQuiz} disabled={!createQuizForm.title.trim() || !createQuizForm.topic.trim()}>
                 <Save className="h-4 w-4 mr-2" />
                 Criar Quiz
               </Button>
             </div>
           </DialogContent>
         </Dialog>

         {/* Modal de Edição de Quiz */}
         <Dialog open={isEditingQuiz} onOpenChange={setIsEditingQuiz}>
           <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
             <DialogHeader>
               <DialogTitle>Editar Quiz</DialogTitle>
             </DialogHeader>
             <div className="grid gap-4 py-4">
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="quiz-title" className="text-right">
                   Título
                 </Label>
                 <Input
                   id="quiz-title"
                   value={editQuizForm.title}
                   onChange={(e) => setEditQuizForm(prev => ({ ...prev, title: e.target.value }))}
                   className="col-span-3"
                   placeholder="Título do quiz"
                 />
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="quiz-topic" className="text-right">
                   Tópico
                 </Label>
                 <Input
                   id="quiz-topic"
                   value={editQuizForm.topic}
                   onChange={(e) => setEditQuizForm(prev => ({ ...prev, topic: e.target.value }))}
                   className="col-span-3"
                   placeholder="Tópico do quiz"
                 />
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="quiz-questions" className="text-right">
                   Questões
                 </Label>
                 <Input
                   id="quiz-questions"
                   type="number"
                   min="1"
                   max="20"
                   value={editQuizForm.question_count}
                   onChange={(e) => setEditQuizForm(prev => ({ ...prev, question_count: parseInt(e.target.value) || 5 }))}
                   className="col-span-3"
                 />
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="quiz-difficulty" className="text-right">
                   Dificuldade
                 </Label>
                 <Select
                   value={editQuizForm.difficulty}
                   onValueChange={(value: 'easy' | 'medium' | 'hard') => 
                     setEditQuizForm(prev => ({ ...prev, difficulty: value }))
                   }
                 >
                   <SelectTrigger className="col-span-3">
                     <SelectValue />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="easy">Fácil</SelectItem>
                     <SelectItem value="medium">Médio</SelectItem>
                     <SelectItem value="hard">Difícil</SelectItem>
                   </SelectContent>
                 </Select>
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="quiz-attempts" className="text-right">
                   Tentativas
                 </Label>
                 <Input
                   id="quiz-attempts"
                   type="number"
                   min="1"
                   max="10"
                   value={editQuizForm.max_attempts}
                   onChange={(e) => setEditQuizForm(prev => ({ ...prev, max_attempts: parseInt(e.target.value) || 1 }))}
                   className="col-span-3"
                   placeholder="Número máximo de tentativas"
                 />
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="quiz-status" className="text-right">
                   Status
                 </Label>
                 <Select
                   value={editQuizForm.status}
                   onValueChange={(value: 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled') => 
                     setEditQuizForm(prev => ({ ...prev, status: value }))
                   }
                 >
                   <SelectTrigger className="col-span-3">
                     <SelectValue />
                   </SelectTrigger>
                   <SelectContent>
                     <SelectItem value="draft">Rascunho</SelectItem>
                     <SelectItem value="scheduled">Agendado</SelectItem>
                     <SelectItem value="active">Ativo</SelectItem>
                     <SelectItem value="completed">Concluído</SelectItem>
                     <SelectItem value="cancelled">Cancelado</SelectItem>
                   </SelectContent>
                 </Select>
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="quiz-start-date" className="text-right">
                   Data Início
                 </Label>
                 <Input
                   id="quiz-start-date"
                   type="datetime-local"
                   value={editQuizForm.start_date ? new Date(editQuizForm.start_date).toISOString().slice(0, 16) : ''}
                   onChange={(e) => setEditQuizForm(prev => ({ 
                     ...prev, 
                     start_date: e.target.value ? new Date(e.target.value).toISOString() : ''
                   }))}
                   className="col-span-3"
                 />
               </div>
               
               <div className="grid grid-cols-4 items-center gap-4">
                 <Label htmlFor="quiz-end-date" className="text-right">
                   Data Fim
                 </Label>
                 <Input
                   id="quiz-end-date"
                   type="datetime-local"
                   value={editQuizForm.end_date ? new Date(editQuizForm.end_date).toISOString().slice(0, 16) : ''}
                   onChange={(e) => setEditQuizForm(prev => ({ 
                     ...prev, 
                     end_date: e.target.value ? new Date(e.target.value).toISOString() : ''
                   }))}
                   className="col-span-3"
                 />
               </div>
             </div>
             <div className="flex justify-end gap-2">
               <Button variant="outline" onClick={handleCancelEditQuiz}>
                 <X className="h-4 w-4 mr-2" />
                 Cancelar
               </Button>
               <Button onClick={handleUpdateQuiz} disabled={!editQuizForm.title.trim() || !editQuizForm.topic.trim()}>
                 <Save className="h-4 w-4 mr-2" />
                 Salvar
               </Button>
             </div>
           </DialogContent>
         </Dialog>
        </div>
      </div>
    );
  });

EnhancedTeacherDashboard.displayName = "EnhancedTeacherDashboard";