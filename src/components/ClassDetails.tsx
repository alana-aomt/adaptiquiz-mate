import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Users,
  ArrowLeft,
  RefreshCw,
  BookOpen,
  Calendar,
  Clock,
  TrendingUp,
  Target,
  Copy,
  CheckCircle,
  BarChart3,
  GraduationCap,
  Mail,
  Eye,
  EyeOff
} from 'lucide-react';
import { SupabaseService, Class, ClassMember, PreConfiguredQuiz } from '@/services/supabase';
import { useToast } from '@/hooks/use-toast';

interface ClassDetailsProps {
  classItem: Class;
  onBack: () => void;
}

export const ClassDetails: React.FC<ClassDetailsProps> = ({ classItem, onBack }) => {
  const [members, setMembers] = useState<ClassMember[]>([]);
  const [quizzes, setQuizzes] = useState<PreConfiguredQuiz[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const { toast } = useToast();

  const loadMembers = async () => {
    setLoading(true);
    try {
      const { data } = await SupabaseService.getClassMembers(classItem.id);
      setMembers(data || []);
    } catch (err: any) {
      toast({
        title: "Erro",
        description: "Erro ao carregar membros da turma.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const loadQuizzes = async () => {
    setLoadingQuizzes(true);
    try {
      const { data } = await SupabaseService.getClassQuizzes(classItem.id);
      setQuizzes(data || []);
    } catch (err: any) {
      toast({
        title: "Erro",
        description: "Erro ao carregar quizzes da turma.",
        variant: "destructive"
      });
    } finally {
      setLoadingQuizzes(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(null), 2000);
    toast({
      title: "Copiado!",
      description: "Código da turma copiado para a área de transferência.",
    });
  };

  useEffect(() => {
    loadMembers();
    loadQuizzes();
  }, [classItem.id]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="outline"
            onClick={onBack}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              loadMembers();
              loadQuizzes();
            }}
            disabled={loading || loadingQuizzes}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${(loading || loadingQuizzes) ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{classItem.name}</h1>
            <p className="text-gray-600 mb-4">{classItem.description || "Sem descrição"}</p>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-sm px-3 py-1">
                  Código: {classItem.code}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(classItem.code)}
                  className="h-8 w-8 p-0"
                >
                  {copiedCode === classItem.code ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{members.length}</p>
              <p className="text-sm text-gray-600">Alunos</p>
            </Card>

            <Card className="p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <BookOpen className="h-6 w-6 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{quizzes.length}</p>
              <p className="text-sm text-gray-600">Quizzes</p>
            </Card>
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-500">
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Criada em: {new Date(classItem.created_at).toLocaleDateString('pt-BR')}
          </p>
        </div>
      </Card>

      {/* Main Content with Tabs */}
      <Tabs defaultValue="members" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="members">Alunos ({members.length})</TabsTrigger>
          <TabsTrigger value="quizzes">Quizzes ({quizzes.length})</TabsTrigger>
        </TabsList>

        {/* Members Tab */}
        <TabsContent value="members" className="space-y-4">
          <Card className="p-6">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
                <span className="ml-2 text-gray-600">Carregando alunos...</span>
              </div>
            ) : members.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {members.map((member) => (
                  <Card key={member.id} className="p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-blue-100 rounded-full">
                        <GraduationCap className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 truncate">
                          {member.user_profiles?.name || member.student_name || 'Nome não disponível'}
                        </h3>
                        {member.user_profiles?.email && (
                          <div className="flex items-center gap-1 mt-1">
                            <Mail className="h-3 w-3 text-gray-400" />
                            <p className="text-sm text-gray-600 truncate">
                              {member.user_profiles.email}
                            </p>
                          </div>
                        )}
                        <div className="flex items-center gap-1 mt-2">
                          <Calendar className="h-3 w-3 text-gray-400" />
                          <p className="text-xs text-gray-500">
                            Entrou em {new Date(member.joined_at).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum aluno cadastrado</h3>
                <p className="text-gray-600 mb-4">Os alunos podem entrar na turma usando o código:</p>
                <div className="flex items-center justify-center gap-2">
                  <Badge variant="outline" className="text-lg px-4 py-2 font-mono">
                    {classItem.code}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(classItem.code)}
                    className="h-8 w-8 p-0"
                  >
                    {copiedCode === classItem.code ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Quizzes Tab */}
        <TabsContent value="quizzes" className="space-y-4">
          <Card className="p-6">
            {loadingQuizzes ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
                <span className="ml-2 text-gray-600">Carregando quizzes...</span>
              </div>
            ) : quizzes.length > 0 ? (
              <div className="space-y-4">
                {quizzes.map((quiz) => (
                  <Card key={quiz.id} className="p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 rounded-full">
                          <BookOpen className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{quiz.title}</h3>
                          <p className="text-sm text-gray-600">{quiz.topic}</p>
                          <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                            <span>{quiz.question_count} questões</span>
                            <span className="capitalize">{quiz.difficulty}</span>
                            <span>máx. {quiz.max_attempts} tentativa{quiz.max_attempts !== 1 ? 's' : ''}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={quiz.is_active ? "default" : "secondary"}>
                          {quiz.is_active ? (
                            <>
                              <Eye className="h-3 w-3 mr-1" />
                              Ativo
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3 w-3 mr-1" />
                              Inativo
                            </>
                          )}
                        </Badge>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOpen className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum quiz criado</h3>
                <p className="text-gray-600">Crie quizzes para esta turma na aba "Quizzes" do dashboard.</p>
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
