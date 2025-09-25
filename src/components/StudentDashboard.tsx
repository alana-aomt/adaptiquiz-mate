import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LogoutButton } from "@/components/LogoutButton";
import { useToast } from "@/hooks/use-toast";
import { SupabaseService, Class, PreConfiguredQuiz } from "@/services/supabase";
import { 
  Brain, 
  Users, 
  BookOpen, 
  Plus, 
  Play, 
  Clock, 
  Target,
  GraduationCap,
  X
} from "lucide-react";

interface StudentDashboardProps {
  user: any;
  onLogout: () => void;
  onStartQuiz: (quiz: PreConfiguredQuiz) => void;
}

type QuizWithClassInfo = PreConfiguredQuiz & { 
  className?: string; 
  classCode?: string;
};

export const StudentDashboard = ({ user, onLogout, onStartQuiz }: StudentDashboardProps) => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [quizzes, setQuizzes] = useState<QuizWithClassInfo[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<Record<number, { attemptsUsed: number; maxAttempts: number; canAttempt: boolean }>>({});
  const [classCode, setClassCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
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
      // Carregar turmas do aluno
      const { data: studentClasses, error: classesError } = await SupabaseService.getStudentClasses(user.id);
      
      if (classesError) {
        console.error('Erro ao carregar turmas:', classesError);
        return;
      }

      const classList = studentClasses?.map((sc: any) => sc.classes).filter(Boolean) || [];
      setClasses(classList);

      // Carregar apenas quizzes ATIVOS de todas as turmas com informação da turma
      const allQuizzes: QuizWithClassInfo[] = [];
      for (const classItem of classList) {
        const { data: classQuizzes } = await SupabaseService.getActiveClassQuizzes(classItem.id);
        if (classQuizzes) {
          // Adicionar informações da turma a cada quiz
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
      // Buscar turma pelo código
      const trimmedCode = classCode.trim().toUpperCase();
      const { data: classData, error: classError } = await SupabaseService.getClassByCode(trimmedCode);
      
      if (classError || !classData) {
        console.error('Erro ao buscar turma:', classError);
        
        let errorMessage = "Código da turma inválido. Verifique e tente novamente.";
        
        // Detectar erro de RLS (Row Level Security)
        if (classError?.code === '42501' || classError?.message?.includes('row-level security')) {
          errorMessage = "Erro de configuração do banco de dados. Entre em contato com o administrador.";
        } else if (classError?.code === 'PGRST116') {
          errorMessage = "Turma não encontrada. Verifique se o código está correto.";
        } else if (!classData && !classError) {
          errorMessage = "Nenhuma turma encontrada com este código.";
        }
        
        toast({
          title: "Erro",
          description: errorMessage,
          variant: "destructive"
        });
        return;
      }

      // Verificar se já está na turma
      const alreadyInClass = classes.some(c => c.id === classData.id);
      if (alreadyInClass) {
        toast({
          title: "Aviso",
          description: "Você já está nesta turma.",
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
      loadStudentData(); // Recarregar dados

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


  const getDifficultyColor = useCallback((difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }, []);

  const getDifficultyLabel = useCallback((difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'Fácil';
      case 'medium': return 'Médio';
      case 'hard': return 'Difícil';
      default: return difficulty;
    }
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-secondary flex items-center justify-center">
        <div className="text-center">
          <Brain className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-lg">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-secondary p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <Card className="p-6 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary/10 rounded-lg">
                <GraduationCap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Dashboard do Aluno</h1>
                <p className="text-muted-foreground">
                  Olá, {user.user_metadata?.name || user.email}!
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <LogoutButton />
            </div>
          </div>
        </Card>

        {/* Join Class Section */}
        <Card className="p-6 shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <Plus className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">Entrar em uma Turma</h2>
          </div>
          
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="classCode">Código da Turma</Label>
              <Input
                id="classCode"
                placeholder="Digite o código da turma (ex: ABC123)"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                className="mt-1"
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={handleJoinClass}
                disabled={isJoiningClass}
                className="bg-gradient-primary border-0 text-white shadow-elegant hover:scale-105 transition-all duration-300"
              >
                {isJoiningClass ? "Entrando..." : "Entrar na Turma"}
              </Button>
            </div>
          </div>
        </Card>

        {/* My Classes */}
        {classes.length > 0 && (
          <Card className="p-6 shadow-card">
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">Minhas Turmas</h2>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {classes.map((classItem) => (
                <div key={classItem.id} className="p-4 border rounded-lg">
                  <h3 className="font-medium mb-2">{classItem.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {classItem.description || "Sem descrição"}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Available Quizzes */}
        {quizzes.length > 0 ? (
          <Card className="p-6 shadow-card">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">Quizzes Disponíveis</h2>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {quizzes.map((quiz) => (
                <div key={quiz.id} className="p-4 border rounded-lg hover:shadow-lg hover:border-primary/30 hover:bg-primary/5 transition-all duration-300">
                  {/* Layout simplificado para alunos */}
                  <div className="mb-3">
                    <h3 className="font-medium text-lg mb-1">{quiz.title}</h3>
                    {/* Nome da Turma */}
                    {quiz.className && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Users className="h-4 w-4 text-primary" />
                        <span>{quiz.className}</span>
                      </div>
                    )}
                  </div>

                  {/* Informações Essenciais */}
                  <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <BookOpen className="h-4 w-4" />
                      <span>{quiz.question_count} questões</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span>15 min</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getDifficultyColor(quiz.difficulty)} size="sm">
                        {getDifficultyLabel(quiz.difficulty)}
                      </Badge>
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
                      size="sm"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Tentativas Esgotadas
                    </Button>
                  ) : (
                    <Button
                      onClick={() => onStartQuiz(quiz)}
                      className="w-full bg-gradient-primary border-0 text-white shadow-elegant hover:scale-105 transition-all duration-300"
                      size="sm"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Iniciar Quiz
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        ) : (
          <Card className="p-6 shadow-card">
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-medium mb-2">Nenhum Quiz Disponível</h3>
              <p className="text-muted-foreground">
                Entre em uma turma para ver os quizzes disponíveis.
              </p>
            </div>
          </Card>
        )}

      </div>
    </div>
  );
};

// Memoizar o componente principal para evitar re-renderizações desnecessárias
export default React.memo(StudentDashboard);
