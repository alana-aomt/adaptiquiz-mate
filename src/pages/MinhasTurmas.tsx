import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { SupabaseService, Class, ClassMember } from "@/services/supabase";
import {
  Users,
  Plus,
  Copy,
  Edit,
  Trash2,
  BookOpen,
  Target,
  Clock,
  UserPlus,
  Eye,
  Calendar,
  BarChart3,
  TrendingUp,
  Award,
  CheckCircle,
  XCircle
} from "lucide-react";

export const MinhasTurmas = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [newClassDescription, setNewClassDescription] = useState("");
  const [userRole, setUserRole] = useState<string>('student');
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);
  const [classMembers, setClassMembers] = useState<ClassMember[]>([]);
  const [classQuizzes, setClassQuizzes] = useState<any[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const { toast } = useToast();

  // Função para gerar código da turma baseado no ID
  const generateClassCodeFromId = (id: number | undefined): string => {
    if (!id) return 'N/A';
    
    // Converter ID para string e pegar os últimos 6 dígitos
    const idStr = id.toString();
    const lastDigits = idStr.slice(-6).padStart(6, '0');
    
    // Gerar código alfanumérico baseado no ID
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    
    for (let i = 0; i < lastDigits.length; i++) {
      const digit = parseInt(lastDigits[i]);
      const charIndex = digit % chars.length;
      code += chars[charIndex];
    }
    
    return code;
  };

  useEffect(() => {
    loadClasses();
    getUserRole();
  }, []);

  const getUserRole = async () => {
    const user = await SupabaseService.getCurrentUser();
    if (user) {
      setUserRole(user.user_metadata?.role || 'student');
    }
  };

  const loadClasses = async () => {
    try {
      setLoading(true);
      const user = await SupabaseService.getCurrentUser();
      if (!user) {
        setClasses([]);
        return;
      }

      const userRole = user.user_metadata?.role || 'student';

      if (userRole === 'teacher') {
        const { data: teacherClasses, error } = await SupabaseService.getTeacherClasses(user.id);
        if (error) {
          console.error('Erro ao carregar turmas do professor:', error);
          toast({
            title: "Erro",
            description: "Não foi possível carregar as turmas.",
            variant: "destructive",
          });
          setClasses([]);
        } else {
          setClasses(teacherClasses || []);
        }
      } else {
        const { data: studentClasses, error } = await SupabaseService.getStudentClasses(user.id);
        if (error) {
          console.error('Erro ao carregar turmas do aluno:', error);
          toast({
            title: "Erro",
            description: "Não foi possível carregar as turmas.",
            variant: "destructive",
          });
          setClasses([]);
        } else {
          // Para alunos, buscar contagens para cada turma
          const classesWithCounts = await Promise.all(
            (studentClasses || []).map(async (member) => {
              const classId = member.classes?.id;
              if (!classId) return { ...member.classes, member_count: 0, quiz_count: 0 };

              // Contar membros da turma
              const { data: members } = await SupabaseService.getClassMembers(classId);
              
              // Contar quizzes da turma
              const { data: quizzes } = await SupabaseService.getClassQuizzes(classId);

              return {
                ...member.classes,
                member_count: members?.length || 0,
                quiz_count: quizzes?.length || 0
              };
            })
          );
          setClasses(classesWithCounts);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar turmas:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as turmas.",
        variant: "destructive",
      });
      setClasses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClass = async () => {
    if (!newClassName.trim()) {
      toast({
        title: "Erro",
        description: "Nome da turma é obrigatório.",
        variant: "destructive",
      });
      return;
    }

    try {
      const user = await SupabaseService.getCurrentUser();
      if (!user) return;

      const { data, error } = await SupabaseService.createClass({
        teacher_id: user.id,
        name: newClassName,
        description: newClassDescription,
      });

      if (error) {
        throw new Error(error.message);
      }

      toast({
        title: "Sucesso",
        description: "Turma criada com sucesso!",
      });

      setNewClassName("");
      setNewClassDescription("");
      setIsCreateDialogOpen(false);
      loadClasses();
    } catch (error) {
      console.error('Erro ao criar turma:', error);
      toast({
        title: "Erro",
        description: "Não foi possível criar a turma.",
        variant: "destructive",
      });
    }
  };

  const copyClassCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: "Código copiado!",
      description: "O código da turma foi copiado para a área de transferência.",
    });
  };

  const loadClassDetails = async (classItem: Class) => {
    try {
      setLoadingDetails(true);
      setSelectedClass(classItem);

      // Carregar membros da turma
      const { data: members, error: membersError } = await SupabaseService.getClassMembers(classItem.id!);
      if (membersError) {
        console.error('Erro ao carregar membros:', membersError);
        setClassMembers([]);
      } else {
        setClassMembers(members || []);
      }

      // Carregar quizzes da turma (apenas para professores)
      if (userRole === 'teacher') {
        const { data: quizzes, error: quizzesError } = await SupabaseService.getClassQuizzes(classItem.id!);
        if (quizzesError) {
          console.error('Erro ao carregar quizzes:', quizzesError);
          setClassQuizzes([]);
        } else {
          setClassQuizzes(quizzes || []);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar detalhes da turma:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os detalhes da turma.",
        variant: "destructive",
      });
    } finally {
      setLoadingDetails(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8">Carregando turmas...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Minhas Turmas</h1>
          <p className="text-gray-600 mt-1">
            {userRole === 'teacher'
              ? 'Gerencie suas turmas e acompanhe o progresso dos alunos'
              : 'Turmas que você está participando'
            }
          </p>
        </div>

        {userRole === 'teacher' && (
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Nova Turma
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Criar Nova Turma</DialogTitle>
                <DialogDescription>
                  Crie uma nova turma para organizar seus alunos e quizzes.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="className">Nome da Turma</Label>
                  <Input
                    id="className"
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                    placeholder="Ex: Matemática 9º Ano"
                  />
                </div>
                <div>
                  <Label htmlFor="classDescription">Descrição (opcional)</Label>
                  <Input
                    id="classDescription"
                    value={newClassDescription}
                    onChange={(e) => setNewClassDescription(e.target.value)}
                    placeholder="Descrição da turma"
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button onClick={handleCreateClass}>
                    Criar Turma
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {classes.length === 0 ? (
        <Card className="p-8 text-center">
          <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {userRole === 'teacher' ? 'Nenhuma turma criada' : 'Você não está em nenhuma turma'}
          </h3>
          <p className="text-gray-600 mb-4">
            {userRole === 'teacher'
              ? 'Crie sua primeira turma para começar a organizar seus alunos'
              : 'Solicite ao seu professor o código de acesso da turma'
            }
          </p>
          {userRole === 'teacher' && (
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Criar Primeira Turma
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((classItem) => (
            <Card key={classItem.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {classItem.name}
                  </h3>
                  {classItem.description && (
                    <p className="text-sm text-gray-600 mb-2">
                      {classItem.description}
                    </p>
                  )}
                </div>
                {userRole === 'teacher' && (
                  <div className="flex space-x-1">
                    <Button size="sm" variant="ghost">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Código da Turma:</span>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="font-mono">
                      {classItem.code || generateClassCodeFromId(classItem.id)}
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyClassCode(classItem.code || generateClassCodeFromId(classItem.id))}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-1" />
                    <span>{classItem.member_count || 0} alunos</span>
                  </div>
                  <div className="flex items-center">
                    <BookOpen className="h-4 w-4 mr-1" />
                    <span>{classItem.quiz_count || 0} quizzes</span>
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <Button 
                    className="w-full" 
                    variant="outline"
                    onClick={() => loadClassDetails(classItem)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Ver Detalhes
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal de Detalhes da Turma */}
      <Dialog open={!!selectedClass} onOpenChange={() => setSelectedClass(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Detalhes da Turma
            </DialogTitle>
            <DialogDescription>
              Visualize informações detalhadas sobre a turma, seus membros e atividades.
            </DialogDescription>
          </DialogHeader>
          
          {selectedClass && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6">
                {/* Informações Básicas */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                  <div>
                    <div className="text-sm text-muted-foreground">Nome da Turma</div>
                    <div className="font-medium">{selectedClass.name}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Código da Turma</div>
                    <div className="font-mono text-sm">{selectedClass.class_code}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Descrição</div>
                    <div className="font-medium">{selectedClass.description || 'Sem descrição'}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Data de Criação</div>
                    <div className="font-medium">
                      {selectedClass.created_at ? new Date(selectedClass.created_at).toLocaleDateString('pt-BR') : 'N/A'}
                    </div>
                  </div>
                </div>

                {/* Estatísticas */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-blue-500" />
                      <div>
                        <div className="text-2xl font-bold">{classMembers.length}</div>
                        <div className="text-sm text-muted-foreground">Alunos</div>
                      </div>
                    </div>
                  </Card>
                  
                  {userRole === 'teacher' && (
                    <Card className="p-4">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-green-500" />
                        <div>
                          <div className="text-2xl font-bold">{classQuizzes.length}</div>
                          <div className="text-sm text-muted-foreground">Quizzes</div>
                        </div>
                      </div>
                    </Card>
                  )}

                  <Card className="p-4">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-purple-500" />
                      <div>
                        <div className="text-2xl font-bold">
                          {userRole === 'teacher' ? classQuizzes.length : 'N/A'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {userRole === 'teacher' ? 'Atividades' : 'Participações'}
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Lista de Membros */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Membros da Turma ({classMembers.length})
                  </h3>
                  
                  {loadingDetails ? (
                    <div className="flex justify-center p-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                    </div>
                  ) : classMembers.length === 0 ? (
                    <Card className="p-6 text-center">
                      <Users className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-muted-foreground">Nenhum aluno nesta turma ainda</p>
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {classMembers.map((member, index) => (
                        <Card key={member.id || index} className="p-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium">
                                {member.student_name?.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div className="flex-1">
                              <div className="font-medium">{member.student_name}</div>
                              <div className="text-sm text-muted-foreground">
                                ID: {member.student_id}
                              </div>
                              {member.joined_at && (
                                <div className="text-xs text-muted-foreground">
                                  Entrou em: {new Date(member.joined_at).toLocaleDateString('pt-BR')}
                                </div>
                              )}
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                {/* Lista de Quizzes (apenas para professores) */}
                {userRole === 'teacher' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      Quizzes da Turma ({classQuizzes.length})
                    </h3>
                    
                    {loadingDetails ? (
                      <div className="flex justify-center p-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                      </div>
                    ) : classQuizzes.length === 0 ? (
                      <Card className="p-6 text-center">
                        <BookOpen className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-muted-foreground">Nenhum quiz criado para esta turma</p>
                      </Card>
                    ) : (
                      <div className="space-y-3">
                        {classQuizzes.map((quiz, index) => (
                          <Card key={quiz.id || index} className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="font-medium">{quiz.title}</h4>
                                <p className="text-sm text-muted-foreground mt-1">
                                  Tópico: {quiz.topic} • {quiz.question_count} questões
                                </p>
                                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Target className="h-3 w-3" />
                                    {quiz.difficulty === 'easy' ? 'Fácil' : 
                                     quiz.difficulty === 'medium' ? 'Médio' : 'Difícil'}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {quiz.time_limit_minutes || 15} min
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Users className="h-3 w-3" />
                                    {quiz.completion_count || 0} tentativas
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge 
                                  variant={quiz.is_active ? "default" : "secondary"}
                                  className="text-xs"
                                >
                                  {quiz.is_active ? 'Visível' : 'Oculto'}
                                </Badge>
                                <Badge 
                                  variant="outline"
                                  className="text-xs"
                                >
                                  {quiz.status === 'active' ? 'Ativo' : 
                                   quiz.status === 'draft' ? 'Rascunho' : 
                                   quiz.status === 'scheduled' ? 'Agendado' : 
                                   quiz.status === 'completed' ? 'Concluído' : 'Cancelado'}
                                </Badge>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};