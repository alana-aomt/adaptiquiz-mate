import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { SupabaseService, PreConfiguredQuiz, Class, StudentSession } from "@/services/supabase";
import { QuizResultsModal } from "@/components/QuizResultsModal";
import { QuizSessionHistory } from "@/components/QuizSessionHistory";
import { ModelSelector } from "@/components/ModelSelector";
import { type AIProvider } from "@/services/aiService";
import {
  PlayCircle,
  Plus,
  Edit,
  Trash2,
  Clock,
  Target,
  BookOpen,
  Users,
  Eye,
  BarChart3,
  Sparkles,
  Database,
  Bot,
  FileText,
  Settings,
  Brain,
  RotateCcw,
  Trophy
} from "lucide-react";

export const Quizzes = () => {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState<PreConfiguredQuiz[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<PreConfiguredQuiz | null>(null);
  const [userRole, setUserRole] = useState<string>('student');
  const [selectedQuizForResults, setSelectedQuizForResults] = useState<{ id: number; title: string } | null>(null);
  const [questionCounts, setQuestionCounts] = useState<Record<string, number>>({});
  const [cardViewMode, setCardViewMode] = useState<Record<number, 'details' | 'sessions'>>({});
  const [quizSessions, setQuizSessions] = useState<Record<number, StudentSession[]>>({});
  const [loadingSessions, setLoadingSessions] = useState<Record<number, boolean>>({});
  const [newQuiz, setNewQuiz] = useState({
    topic: "",
    questionCount: 10,
    difficulty: "medium" as "easy" | "medium" | "hard",
    classId: "",
    timeLimit: 15,
    maxAttempts: 1,
    aiProvider: undefined as AIProvider | undefined,
    questionSource: "generate" as "generate" | "bank"
  });
  const [editQuiz, setEditQuiz] = useState({
    topic: "",
    questionCount: 10,
    difficulty: "medium" as "easy" | "medium" | "hard",
    classId: "",
    timeLimit: 15,
    maxAttempts: 1,
    status: "draft" as "draft" | "scheduled" | "active" | "completed" | "cancelled",
    aiProvider: undefined as AIProvider | undefined,
    questionSource: "generate" as "generate" | "bank"
  });
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const user = await SupabaseService.getCurrentUser();
      if (!user) return;

      const role = user.user_metadata?.role || 'student';
      setUserRole(role);

      if (role === 'teacher') {
        const [teacherQuizzes, { data: teacherClasses, error: classesError }] = await Promise.all([
          SupabaseService.getTeacherQuizzes(user.id),
          SupabaseService.getTeacherClasses(user.id)
        ]);

        setQuizzes(teacherQuizzes || []);
        await loadQuestionCounts(teacherQuizzes || []);

        if (classesError) {
          console.error('Erro ao carregar turmas:', classesError);
          setClasses([]);
        } else {
          setClasses(teacherClasses || []);
        }
      } else {
        const studentQuizzes = await SupabaseService.getStudentQuizzes(user.id);
        setQuizzes(studentQuizzes || []);
        await loadQuestionCounts(studentQuizzes || []);
      }
    } catch (error) {
      console.error('Erro ao carregar quizzes:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os quizzes.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadQuestionCounts = async (quizzes: PreConfiguredQuiz[]) => {
    try {
      const uniqueTopics = [...new Set(quizzes.map(quiz => quiz.topic))];
      const counts: Record<string, number> = {};

      for (const topic of uniqueTopics) {
        const { data, error } = await SupabaseService.countQuestionsForTopic(topic);
        if (!error && data !== undefined) {
          counts[topic] = data;
        } else {
          counts[topic] = 0;
        }
      }

      setQuestionCounts(counts);
    } catch (error) {
      console.warn('Erro ao carregar contagens de questões:', error);
    }
  };

  const handleCreateQuiz = async () => {
    if (!newQuiz.topic.trim() || !newQuiz.classId) {
      toast({
        title: "Erro",
        description: "Tópico e turma são obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    try {
      const user = await SupabaseService.getCurrentUser();
      if (!user) return;

      const { data, error } = await SupabaseService.createPreConfiguredQuiz(
        parseInt(newQuiz.classId),
        newQuiz.topic,
        newQuiz.topic, // title - using topic as title for now
        newQuiz.questionCount,
        newQuiz.difficulty,
        newQuiz.maxAttempts, // max attempts
        newQuiz.timeLimit, // time limit in minutes
        undefined, // start date
        undefined, // end date
        'active', // status
        newQuiz.aiProvider, // ai provider
        newQuiz.questionSource === 'generate' ? 'ia' : 'banco' // question source
      );

      if (error) {
        throw new Error(error.message);
      }


      toast({
        title: "Sucesso",
        description: "Quiz criado com sucesso!",
      });

      setNewQuiz({
        topic: "",
        questionCount: 10,
        difficulty: "medium",
        classId: "",
        timeLimit: 15,
        maxAttempts: 1,
        aiProvider: undefined,
        questionSource: "generate"
      });
      setIsCreateDialogOpen(false);
      loadData();
    } catch (error) {
      console.error('Erro ao criar quiz:', error);
      toast({
        title: "Erro",
        description: "Não foi possível criar o quiz.",
        variant: "destructive",
      });
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'Fácil';
      case 'medium': return 'Médio';
      case 'hard': return 'Difícil';
      default: return difficulty;
    }
  };

  const getProviderInfo = (provider?: string) => {
    switch (provider) {
      case 'openai':
        return {
          name: 'OpenAI',
          model: import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o-mini',
        };
      case 'groq':
        return {
          name: 'GROQ',
          model: import.meta.env.VITE_MODEL || 'llama-3.1-8b-instant',
        };
      default:
        return {
          name: 'Padrão',
          model: 'Modelo não especificado',
        };
    }
  };

  const handleViewResults = (quiz: PreConfiguredQuiz) => {
    if (!quiz.id) return;

    setSelectedQuizForResults({
      id: quiz.id,
      title: quiz.title || quiz.topic
    });
  };

  const handleCloseResults = () => {
    setSelectedQuizForResults(null);
  };

  // Função para alternar entre visualização de detalhes e sessões
  const toggleCardView = async (quizId: number) => {
    const currentMode = cardViewMode[quizId] || 'details';
    const newMode = currentMode === 'details' ? 'sessions' : 'details';
    
    setCardViewMode(prev => ({
      ...prev,
      [quizId]: newMode
    }));

    // Se mudando para sessões e ainda não carregou, buscar sessões
    if (newMode === 'sessions' && !quizSessions[quizId]) {
      await loadQuizSessions(quizId);
    }
  };

  // Função para carregar sessões de um quiz específico
  const loadQuizSessions = async (quizId: number) => {
    const user = await SupabaseService.getCurrentUser();
    if (!user) return;

    setLoadingSessions(prev => ({ ...prev, [quizId]: true }));
    
    try {
      const sessions = await SupabaseService.getStudentQuizSessions(user.id, quizId);
      setQuizSessions(prev => ({
        ...prev,
        [quizId]: sessions
      }));
    } catch (error) {
      console.error('Erro ao carregar sessões do quiz:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar histórico de tentativas",
        variant: "destructive"
      });
    } finally {
      setLoadingSessions(prev => ({ ...prev, [quizId]: false }));
    }
  };

  const handleEditQuiz = (quiz: PreConfiguredQuiz) => {
    setEditingQuiz(quiz);
    setEditQuiz({
      topic: quiz.topic || "",
      questionCount: quiz.question_count || 10,
      difficulty: quiz.difficulty || "medium",
      classId: quiz.class_id?.toString() || "",
      timeLimit: quiz.time_limit_minutes || 15,
      maxAttempts: quiz.max_attempts || 1,
      status: quiz.status || "draft",
      aiProvider: quiz.ai_provider as AIProvider || undefined,
      questionSource: quiz.question_source === 'ia' ? 'generate' : 'bank'
    });
    setIsEditDialogOpen(true);
  };

  const handleDeleteQuiz = async (quiz: PreConfiguredQuiz) => {
    if (!quiz.id) return;
    
    if (confirm('Tem certeza que deseja excluir este quiz?')) {
      try {
        const { error } = await SupabaseService.deletePreConfiguredQuiz(quiz.id);
        if (error) {
          throw new Error(error.message);
        }
        
        toast({
          title: "Sucesso",
          description: "Quiz excluído com sucesso!",
        });
        
        loadData();
      } catch (error) {
        console.error('Erro ao excluir quiz:', error);
        toast({
          title: "Erro",
          description: "Não foi possível excluir o quiz.",
          variant: "destructive",
        });
      }
    }
  };

  const handleToggleVisibility = async (quiz: PreConfiguredQuiz) => {
    if (!quiz.id) return;
    
    try {
      const { error } = await SupabaseService.updatePreConfiguredQuiz(quiz.id, {
        is_active: !quiz.is_active
      });
      
      if (error) {
        throw new Error(error.message);
      }
      
      toast({
        title: "Sucesso",
        description: `Quiz ${quiz.is_active ? 'ocultado' : 'tornado visível'} com sucesso!`,
      });
      
      loadData();
    } catch (error) {
      console.error('Erro ao alterar visibilidade do quiz:', error);
      toast({
        title: "Erro",
        description: "Não foi possível alterar a visibilidade do quiz.",
        variant: "destructive",
      });
    }
  };

  const handleStartQuiz = (quiz: PreConfiguredQuiz) => {
    if (!quiz.id) return;
    
    // Verificar se o aluno ainda tem tentativas disponíveis
    if (!quiz.can_attempt) {
      toast({
        title: "Tentativas Esgotadas",
        description: "Você já utilizou todas as tentativas disponíveis para este quiz.",
        variant: "destructive",
      });
      return;
    }
    
    // Confirmar se o aluno quer iniciar o quiz
    if (confirm(`Deseja iniciar o quiz "${quiz.topic}"?\n\nTempo limite: ${quiz.time_limit_minutes || 15} minutos\nTentativas restantes: ${quiz.attempts_remaining}`)) {
      // Navegar para a página do quiz
      navigate(`/app/quiz/${quiz.id}`, {
        state: {
          quiz: quiz,
          isPreConfigured: true
        }
      });
    }
  };

  const handleTestQuiz = (quiz: PreConfiguredQuiz) => {
    if (!quiz.id) return;
    
    // Confirmar se o professor quer testar o quiz
    if (confirm(`🧪 Testar quiz "${quiz.topic}" em modo preview?\n\n• Sem limite de tempo\n• Respostas corretas mostradas\n• Sistema adaptativo visível\n• Não salva no histórico`)) {
      // Navegar para a página do quiz em modo teste
      navigate(`/app/quiz/${quiz.id}/test`, {
        state: {
          quiz: quiz,
          isPreConfigured: true,
          testMode: {
            isTestMode: true,
            showCorrectAnswers: true,
            showDifficultyLevel: true,
            showAdaptiveChanges: true,
            skipTimeLimit: true,
            allowRestart: true,
            dontSaveResults: true
          }
        }
      });
    }
  };

  const handleUpdateQuiz = async () => {
    if (!editingQuiz?.id || !editQuiz.topic.trim() || !editQuiz.classId) {
      toast({
        title: "Erro",
        description: "Tópico e turma são obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await SupabaseService.updatePreConfiguredQuiz(editingQuiz.id, {
        topic: editQuiz.topic,
        title: editQuiz.topic, // using topic as title
        question_count: editQuiz.questionCount,
        difficulty: editQuiz.difficulty,
        max_attempts: editQuiz.maxAttempts,
        status: editQuiz.status,
        ai_provider: editQuiz.aiProvider,
        question_source: editQuiz.questionSource === 'generate' ? 'ia' : 'banco'
      });

      if (error) {
        throw new Error(error.message);
      }


      toast({
        title: "Sucesso",
        description: "Quiz atualizado com sucesso!",
      });

        setEditQuiz({
          topic: "",
          questionCount: 10,
          difficulty: "medium",
          classId: "",
          timeLimit: 15,
          maxAttempts: 1,
          status: "draft",
          aiProvider: undefined
        });
      setEditingQuiz(null);
      setIsEditDialogOpen(false);
      loadData();
    } catch (error) {
      console.error('Erro ao atualizar quiz:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o quiz.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8">Carregando quizzes...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quizzes</h1>
          <p className="text-gray-600 mt-1">
            {userRole === 'teacher'
              ? 'Crie e gerencie quizzes para suas turmas'
              : 'Quizzes disponíveis para você'
            }
          </p>
        </div>

        {userRole === 'teacher' && (
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Novo Quiz
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
              <DialogHeader className="flex-shrink-0 pb-4 border-b">
                <DialogTitle className="text-xl font-semibold">Criar Novo Quiz</DialogTitle>
              </DialogHeader>
              
              <div className="flex-1 overflow-y-auto px-1">
                <div className="space-y-6 py-6">
                  {/* Seção 1: Informações Básicas */}
                  <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <FileText className="h-6 w-6 text-blue-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-blue-800">Informações Básicas</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="md:col-span-2">
                        <Label htmlFor="topic" className="text-sm font-medium text-gray-700">Tópico</Label>
                        <Input
                          id="topic"
                          value={newQuiz.topic}
                          onChange={(e) => setNewQuiz({...newQuiz, topic: e.target.value})}
                          placeholder="Ex: Matemática Básica"
                          className="mt-2 focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="class" className="text-sm font-medium text-gray-700">Turma</Label>
                        <Select value={newQuiz.classId} onValueChange={(value) => setNewQuiz({...newQuiz, classId: value})}>
                          <SelectTrigger className="mt-2 focus:border-blue-500 focus:ring-blue-500">
                            <SelectValue placeholder="Selecione uma turma" />
                          </SelectTrigger>
                          <SelectContent>
                            {classes.map((classItem) => (
                              <SelectItem key={classItem.id} value={classItem.id!}>
                                {classItem.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Seção 2: Configurações */}
                  <div className="bg-green-50/50 border border-green-100 rounded-lg p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Settings className="h-6 w-6 text-green-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-green-800">Configurações</h3>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      <div>
                        <Label htmlFor="questionCount" className="text-sm font-medium text-gray-700">Questões</Label>
                        <Select
                          value={newQuiz.questionCount.toString()}
                          onValueChange={(value) => setNewQuiz({...newQuiz, questionCount: parseInt(value)})}
                        >
                          <SelectTrigger className="mt-2 focus:border-green-500 focus:ring-green-500">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="5">5 questões</SelectItem>
                            <SelectItem value="10">10 questões</SelectItem>
                            <SelectItem value="15">15 questões</SelectItem>
                            <SelectItem value="20">20 questões</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="timeLimit" className="text-sm font-medium text-gray-700">Tempo (min)</Label>
                        <Select
                          value={newQuiz.timeLimit.toString()}
                          onValueChange={(value) => setNewQuiz({...newQuiz, timeLimit: parseInt(value)})}
                        >
                          <SelectTrigger className="mt-2 focus:border-green-500 focus:ring-green-500">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="15">15 min</SelectItem>
                            <SelectItem value="30">30 min</SelectItem>
                            <SelectItem value="45">45 min</SelectItem>
                            <SelectItem value="60">60 min</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="difficulty" className="text-sm font-medium text-gray-700">Dificuldade</Label>
                        <Select value={newQuiz.difficulty} onValueChange={(value) => setNewQuiz({...newQuiz, difficulty: value as any})}>
                          <SelectTrigger className="mt-2 focus:border-green-500 focus:ring-green-500">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="easy">Fácil</SelectItem>
                            <SelectItem value="medium">Médio</SelectItem>
                            <SelectItem value="hard">Difícil</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="maxAttempts" className="text-sm font-medium text-gray-700">Tentativas Máx.</Label>
                        <Select
                          value={newQuiz.maxAttempts.toString()}
                          onValueChange={(value) => setNewQuiz({...newQuiz, maxAttempts: parseInt(value)})}
                        >
                          <SelectTrigger className="mt-2 focus:border-green-500 focus:ring-green-500">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 tentativa</SelectItem>
                            <SelectItem value="2">2 tentativas</SelectItem>
                            <SelectItem value="3">3 tentativas</SelectItem>
                            <SelectItem value="5">5 tentativas</SelectItem>
                            <SelectItem value="10">10 tentativas</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Seção 3: IA & Fonte */}
                  <div className="bg-purple-50/50 border border-purple-100 rounded-lg p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Brain className="h-6 w-6 text-purple-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-purple-800">IA & Fonte</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-2 block">Modelo de IA</Label>
                        <ModelSelector
                          selectedProvider={newQuiz.aiProvider}
                          onProviderChange={(provider) => setNewQuiz({...newQuiz, aiProvider: provider})}
                        />
                      </div>

                      <div>
                        <Label htmlFor="questionSource" className="text-sm font-medium text-gray-700">Fonte das Questões</Label>
                        <Select value={newQuiz.questionSource} onValueChange={(value: 'generate' | 'bank') => setNewQuiz({...newQuiz, questionSource: value})}>
                          <SelectTrigger className="mt-2 focus:border-purple-500 focus:ring-purple-500">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="generate">
                              <div className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-blue-500" />
                                <span>Gerar novas questões (IA)</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="bank">
                              <div className="flex items-center gap-2">
                                <Database className="h-4 w-4 text-green-500" />
                                <span>Usar banco de questões</span>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-600 mt-2">
                          {newQuiz.questionSource === 'generate' 
                            ? 'O sistema gerará questões personalizadas usando IA'
                            : 'O sistema utilizará questões já existentes no banco'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rodapé fixo com botões */}
              <div className="flex-shrink-0 flex justify-end space-x-2 pt-4 border-t bg-white">
                <Button
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button onClick={handleCreateQuiz} className="bg-blue-600 hover:bg-blue-700">
                  Criar Quiz
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Modal de Edição */}
        {userRole === 'teacher' && (
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
              <DialogHeader className="flex-shrink-0 pb-4 border-b">
                <DialogTitle className="text-xl font-semibold">Editar Quiz</DialogTitle>
              </DialogHeader>
              
              <div className="flex-1 overflow-y-auto px-1">
                <div className="space-y-6 py-6">
                  {/* Seção 1: Informações Básicas */}
                  <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <FileText className="h-6 w-6 text-blue-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-blue-800">Informações Básicas</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="md:col-span-2">
                        <Label htmlFor="editTopic" className="text-sm font-medium text-gray-700">Tópico</Label>
                        <Input
                          id="editTopic"
                          value={editQuiz.topic}
                          onChange={(e) => setEditQuiz({...editQuiz, topic: e.target.value})}
                          placeholder="Ex: Matemática Básica"
                          className="mt-2 focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="editClass" className="text-sm font-medium text-gray-700">Turma</Label>
                        <Select value={editQuiz.classId} onValueChange={(value) => setEditQuiz({...editQuiz, classId: value})}>
                          <SelectTrigger className="mt-2 focus:border-blue-500 focus:ring-blue-500">
                            <SelectValue placeholder="Selecione uma turma" />
                          </SelectTrigger>
                          <SelectContent>
                            {classes.map((classItem) => (
                              <SelectItem key={classItem.id} value={classItem.id?.toString()}>
                                {classItem.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label htmlFor="editStatus" className="text-sm font-medium text-gray-700">Status</Label>
                        <Select value={editQuiz.status} onValueChange={(value) => setEditQuiz({...editQuiz, status: value as any})}>
                          <SelectTrigger className="mt-2 focus:border-blue-500 focus:ring-blue-500">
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
                    </div>
                  </div>

                  {/* Seção 2: Configurações */}
                  <div className="bg-green-50/50 border border-green-100 rounded-lg p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Settings className="h-6 w-6 text-green-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-green-800">Configurações</h3>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      <div>
                        <Label htmlFor="editQuestionCount" className="text-sm font-medium text-gray-700">Questões</Label>
                        <Select
                          value={editQuiz.questionCount.toString()}
                          onValueChange={(value) => setEditQuiz({...editQuiz, questionCount: parseInt(value)})}
                        >
                          <SelectTrigger className="mt-2 focus:border-green-500 focus:ring-green-500">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="5">5 questões</SelectItem>
                            <SelectItem value="10">10 questões</SelectItem>
                            <SelectItem value="15">15 questões</SelectItem>
                            <SelectItem value="20">20 questões</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="editTimeLimit" className="text-sm font-medium text-gray-700">Tempo (min)</Label>
                        <Select
                          value={editQuiz.timeLimit.toString()}
                          onValueChange={(value) => setEditQuiz({...editQuiz, timeLimit: parseInt(value)})}
                        >
                          <SelectTrigger className="mt-2 focus:border-green-500 focus:ring-green-500">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="15">15 min</SelectItem>
                            <SelectItem value="30">30 min</SelectItem>
                            <SelectItem value="45">45 min</SelectItem>
                            <SelectItem value="60">60 min</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="editDifficulty" className="text-sm font-medium text-gray-700">Dificuldade</Label>
                        <Select value={editQuiz.difficulty} onValueChange={(value) => setEditQuiz({...editQuiz, difficulty: value as any})}>
                          <SelectTrigger className="mt-2 focus:border-green-500 focus:ring-green-500">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="easy">Fácil</SelectItem>
                            <SelectItem value="medium">Médio</SelectItem>
                            <SelectItem value="hard">Difícil</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="editMaxAttempts" className="text-sm font-medium text-gray-700">Tentativas Máx.</Label>
                        <Select
                          value={editQuiz.maxAttempts.toString()}
                          onValueChange={(value) => setEditQuiz({...editQuiz, maxAttempts: parseInt(value)})}
                        >
                          <SelectTrigger className="mt-2 focus:border-green-500 focus:ring-green-500">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 tentativa</SelectItem>
                            <SelectItem value="2">2 tentativas</SelectItem>
                            <SelectItem value="3">3 tentativas</SelectItem>
                            <SelectItem value="5">5 tentativas</SelectItem>
                            <SelectItem value="10">10 tentativas</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Seção 3: IA & Fonte */}
                  <div className="bg-purple-50/50 border border-purple-100 rounded-lg p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Brain className="h-6 w-6 text-purple-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-purple-800">IA & Fonte</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label className="text-sm font-medium text-gray-700 mb-2 block">Modelo de IA</Label>
                        <ModelSelector
                          selectedProvider={editQuiz.aiProvider}
                          onProviderChange={(provider) => setEditQuiz({...editQuiz, aiProvider: provider})}
                        />
                      </div>

                      <div>
                        <Label htmlFor="editQuestionSource" className="text-sm font-medium text-gray-700">Fonte das Questões</Label>
                        <Select value={editQuiz.questionSource} onValueChange={(value: 'generate' | 'bank') => setEditQuiz({...editQuiz, questionSource: value})}>
                          <SelectTrigger className="mt-2 focus:border-purple-500 focus:ring-purple-500">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="generate">
                              <div className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-blue-500" />
                                <span>Gerar novas questões (IA)</span>
                              </div>
                            </SelectItem>
                            <SelectItem value="bank">
                              <div className="flex items-center gap-2">
                                <Database className="h-4 w-4 text-green-500" />
                                <span>Usar banco de questões</span>
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-600 mt-2">
                          {editQuiz.questionSource === 'generate' 
                            ? 'O sistema gerará questões personalizadas usando IA'
                            : 'O sistema utilizará questões já existentes no banco'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rodapé fixo com botões */}
              <div className="flex-shrink-0 flex justify-end space-x-2 pt-4 border-t bg-white">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setEditingQuiz(null);
                  }}
                >
                  Cancelar
                </Button>
                <Button onClick={handleUpdateQuiz} className="bg-blue-600 hover:bg-blue-700">
                  Salvar Alterações
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {quizzes.length === 0 ? (
        <Card className="p-8 text-center">
          <PlayCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {userRole === 'teacher' ? 'Nenhum quiz criado' : 'Nenhum quiz disponível'}
          </h3>
          <p className="text-gray-600 mb-4">
            {userRole === 'teacher'
              ? 'Crie seu primeiro quiz para suas turmas'
              : 'Aguarde seu professor criar quizzes para você'
            }
          </p>
          {userRole === 'teacher' && (
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Criar Primeiro Quiz
            </Button>
          )}
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(
            quizzes.reduce((groups, quiz) => {
              const className = quiz.className || 'Turma não especificada';
              if (!groups[className]) {
                groups[className] = [];
              }
              groups[className].push(quiz);
              return groups;
            }, {} as Record<string, typeof quizzes>)
          ).map(([className, classQuizzes]) => (
            <div key={className} className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  <h2 className="text-xl font-semibold text-gray-900">{className}</h2>
                </div>
                <Badge variant="secondary" className="ml-auto">
                  {classQuizzes.length} quiz{classQuizzes.length !== 1 ? 'zes' : ''}
                </Badge>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {classQuizzes.map((quiz) => (
                  <Card key={quiz.id} className="p-6 hover:shadow-lg transition-shadow">
                    {userRole === 'student' ? (
                      // Layout simplificado para alunos
                      <>
                        {/* Cabeçalho com toggle */}
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-1">
                              {quiz.topic}
                            </h3>
                            {/* Nome da Turma */}
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Users className="h-4 w-4 text-primary" />
                              <span>{className}</span>
                            </div>
                          </div>
                          
                          {/* Toggle Button */}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => quiz.id && toggleCardView(quiz.id)}
                            className="text-gray-500 hover:text-gray-700"
                            title={cardViewMode[quiz.id!] === 'sessions' ? 'Ver detalhes do quiz' : 'Ver minhas tentativas'}
                          >
                            {cardViewMode[quiz.id!] === 'sessions' ? (
                              <RotateCcw className="h-4 w-4" />
                            ) : (
                              <Trophy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>

                        {/* Conteúdo condicional */}
                        {cardViewMode[quiz.id!] === 'sessions' ? (
                          // Visualização de sessões
                          <QuizSessionHistory
                            sessions={quizSessions[quiz.id!] || []}
                            loading={loadingSessions[quiz.id!] || false}
                            onViewAllSessions={() => {
                              // Navegar para página de sessões com filtro do quiz
                              navigate('/app/sessoes');
                            }}
                          />
                        ) : (
                          // Visualização de detalhes (padrão)
                          <>
                            {/* Informações Essenciais */}
                            <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                              <div className="flex items-center gap-2 text-gray-600">
                                <BookOpen className="h-4 w-4" />
                                <span>{quiz.question_count} questões</span>
                              </div>
                              <div className="flex items-center gap-2 text-gray-600">
                                <Clock className="h-4 w-4" />
                                <span>{quiz.time_limit_minutes || 15} min</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge className={getDifficultyColor(quiz.difficulty)} size="sm">
                                  {getDifficultyLabel(quiz.difficulty)}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2 text-gray-600">
                                <Target className="h-4 w-4" />
                                <span>{quiz.attempts_made || 0}/{quiz.max_attempts || 1} tentativas</span>
                              </div>
                            </div>

                            {/* Botão de Ação */}
                            <Button
                              className="w-full"
                              disabled={!quiz.can_attempt}
                              onClick={() => handleStartQuiz(quiz)}
                            >
                              <PlayCircle className="h-4 w-4 mr-2" />
                              {quiz.can_attempt ? 'Iniciar Quiz' : 'Tentativas Esgotadas'}
                            </Button>
                          </>
                        )}
                      </>
                    ) : (
                      // Layout completo para professores
                      <>
                        {/* Cabeçalho com ações */}
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">
                              {quiz.topic}
                            </h3>
                          </div>
                          <div className="flex space-x-1">
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleTestQuiz(quiz)}
                              title="Testar quiz (modo preview)"
                              className="text-orange-600 hover:text-orange-700"
                            >
                              <Target className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleToggleVisibility(quiz)}
                              title={quiz.is_active ? 'Ocultar quiz' : 'Mostrar quiz'}
                            >
                              <Eye className={`h-4 w-4 ${quiz.is_active ? 'text-green-600' : 'text-gray-400'}`} />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleEditQuiz(quiz)}
                              title="Editar quiz"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleDeleteQuiz(quiz)}
                              title="Excluir quiz"
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-4 mb-4">
                          {/* Seção 1: Informações Básicas */}
                          <div className="bg-blue-50/30 border border-blue-100/50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <FileText className="h-4 w-4 text-blue-600" />
                              <h4 className="text-sm font-medium text-blue-800">Informações Básicas</h4>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <Badge className={getDifficultyColor(quiz.difficulty)}>
                                {getDifficultyLabel(quiz.difficulty)}
                              </Badge>
                              <Badge variant="outline" className="text-gray-600 border-gray-200">
                                Status: {quiz.status === 'active' ? 'Ativo' : quiz.status === 'draft' ? 'Rascunho' : quiz.status}
                              </Badge>
                            </div>
                          </div>

                          {/* Seção 2: Configurações */}
                          <div className="bg-green-50/30 border border-green-100/50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <Settings className="h-4 w-4 text-green-600" />
                              <h4 className="text-sm font-medium text-green-800">Configurações</h4>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div className="flex items-center text-gray-600">
                                <BookOpen className="h-3 w-3 mr-1" />
                                <span>{quiz.question_count} questões</span>
                              </div>
                              <div className="flex items-center text-gray-600">
                                <Clock className="h-3 w-3 mr-1" />
                                <span>{quiz.time_limit_minutes || 15} min</span>
                              </div>
                              <div className="flex items-center text-gray-600">
                                <BarChart3 className="h-3 w-3 mr-1" />
                                <span>{quiz.max_attempts || 1} tentativas</span>
                              </div>
                            </div>
                          </div>

                          {/* Seção 3: IA & Fonte */}
                          <div className="bg-purple-50/30 border border-purple-100/50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <Brain className="h-4 w-4 text-purple-600" />
                              <h4 className="text-sm font-medium text-purple-800">IA & Fonte</h4>
                            </div>
                            <div className="space-y-2">
                              <Badge variant="outline" className="text-purple-600 border-purple-200">
                                <Bot className="h-3 w-3 mr-1" />
                                {getProviderInfo(quiz.ai_provider)?.name}
                              </Badge>
                              
                              {/* Informação sobre questões no banco */}
                              <div className="flex items-center text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                <Database className="h-3 w-3 mr-1" />
                                <span>{questionCounts[quiz.topic] || 0} questões no banco</span>
                              </div>

                              {/* Fonte das questões */}
                              <div className={`flex items-center text-xs px-2 py-1 rounded ${
                                quiz.question_source === 'ia' 
                                  ? 'text-purple-600 bg-purple-50' 
                                  : 'text-green-600 bg-green-50'
                              }`}>
                                {quiz.question_source === 'ia' ? (
                                  <Sparkles className="h-3 w-3 mr-1" />
                                ) : (
                                  <Database className="h-3 w-3 mr-1" />
                                )}
                                <span>
                                  {quiz.question_source === 'ia' 
                                    ? 'Questões geradas por IA' 
                                    : 'Questões do banco'
                                  }
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 border-t">
                          <Button
                            className="w-full"
                            variant="outline"
                            onClick={() => handleViewResults(quiz)}
                          >
                            <BarChart3 className="h-4 w-4 mr-2" />
                            Ver Resultados
                          </Button>
                        </div>
                      </>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de Resultados */}
      {selectedQuizForResults && (
        <QuizResultsModal
          quizId={selectedQuizForResults.id}
          quizTitle={selectedQuizForResults.title}
          isOpen={!!selectedQuizForResults}
          onClose={handleCloseResults}
        />
      )}
    </div>
  );
};