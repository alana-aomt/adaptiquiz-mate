import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { SupabaseService, StudentSession } from "@/services/supabase";
import { debugLog } from "@/utils/debug";
import { SessionDetailsModal } from "@/components/SessionDetailsModal";
import {
  History,
  Clock,
  Target,
  BookOpen,
  User,
  Calendar,
  TrendingUp,
  Download,
  Filter,
  Search,
  BarChart3
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export const Sessoes = () => {
  const [sessions, setSessions] = useState<StudentSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string>('student');
  const [selectedSessionForDetails, setSelectedSessionForDetails] = useState<{ id: number | string; topic: string } | null>(null);
  const [filters, setFilters] = useState({
    search: "",
    topic: "",
    difficulty: "",
    dateRange: "all"
  });
  const { toast } = useToast();

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      setLoading(true);
      debugLog.log('🔄 Carregando sessões...');
      
      const user = await SupabaseService.getCurrentUser();
      if (!user) {
        debugLog.log('❌ Usuário não encontrado');
        return;
      }

      debugLog.log('👤 Usuário encontrado:', {
        id: user.id,
        email: user.email,
        metadata: user.user_metadata
      });

      const role = user.user_metadata?.role || 'student';
      setUserRole(role);
      debugLog.log('🎭 Role do usuário:', role);

      let sessionsData: StudentSession[] = [];

      if (role === 'teacher') {
        debugLog.log('👨‍🏫 Carregando sessões do professor...');
        sessionsData = await SupabaseService.getTeacherSessions(user.id);
        debugLog.log('👨‍🏫 Sessões do professor encontradas:', sessionsData.length);
      } else {
        debugLog.log('👨‍🎓 Carregando sessões do aluno...');
        debugLog.log('👨‍🎓 User ID para aluno:', user.id);
        sessionsData = await SupabaseService.getStudentSessions(user.id);
        debugLog.log('👨‍🎓 Sessões do aluno encontradas:', sessionsData.length);
      }

      debugLog.log('📊 Sessões carregadas:', sessionsData.length, sessionsData);
      setSessions(sessionsData);
    } catch (error) {
      console.error('❌ Erro ao carregar sessões:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as sessões.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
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

  const filteredSessions = sessions.filter(session => {
    if (filters.search && !session.topic.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    if (filters.topic && session.topic !== filters.topic) {
      return false;
    }
    if (filters.difficulty && session.difficulty !== filters.difficulty) {
      return false;
    }
    // Adicionar filtro de data se necessário
    return true;
  });

  const uniqueTopics = [...new Set(sessions.map(s => s.topic))];
  debugLog.log('🔍 Tópicos únicos encontrados:', uniqueTopics);
  debugLog.log('🔍 Total de sessões:', sessions.length);
  debugLog.log('🔍 Sessões com tópicos:', sessions.map(s => ({ id: s.id, topic: s.topic })));

  const exportSessions = () => {
    const csvContent = [
      ['Data', 'Tópico', 'Dificuldade', 'Pontuação', 'Tempo', 'Questões Corretas', 'Total de Questões'],
      ...filteredSessions.map(session => [
        session.completed_at ? 
          format(new Date(session.completed_at), 'dd/MM/yyyy HH:mm', { locale: ptBR }) :
          format(new Date(session.created_at), 'dd/MM/yyyy HH:mm', { locale: ptBR }),
        session.topic,
        getDifficultyLabel(session.difficulty),
        `${session.score}%`,
        `${Math.round(session.time_taken / 60)}min`,
        session.correct_answers.toString(),
        session.total_questions.toString()
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sessoes-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleViewDetails = (session: StudentSession) => {
    if (!session.id) return;

    setSelectedSessionForDetails({
      id: session.id,
      topic: session.topic
    });
  };

  const handleCloseDetails = () => {
    setSelectedSessionForDetails(null);
  };

  if (loading) {
    return <div className="flex justify-center p-8">Carregando sessões...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sessões</h1>
          <p className="text-gray-600 mt-1">
            {userRole === 'teacher'
              ? 'Histórico de sessões dos seus alunos'
              : 'Seu histórico de quizzes realizados'
            }
          </p>
        </div>

        {sessions.length > 0 && (
          <Button onClick={exportSessions} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
        )}
      </div>

      {/* Filtros */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar por tópico..."
                value={filters.search}
                onChange={(e) => setFilters({...filters, search: e.target.value})}
                className="pl-10"
              />
            </div>
          </div>

          <Select value={filters.topic || "all"} onValueChange={(value) => setFilters({...filters, topic: value === "all" ? "" : value})}>
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por tópico" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tópicos</SelectItem>
              {uniqueTopics.map((topic) => (
                <SelectItem key={topic} value={topic}>{topic}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.difficulty || "all"} onValueChange={(value) => setFilters({...filters, difficulty: value === "all" ? "" : value})}>
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por dificuldade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as dificuldades</SelectItem>
              <SelectItem value="easy">Fácil</SelectItem>
              <SelectItem value="medium">Médio</SelectItem>
              <SelectItem value="hard">Difícil</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.dateRange} onValueChange={(value) => setFilters({...filters, dateRange: value})}>
            <SelectTrigger>
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os períodos</SelectItem>
              <SelectItem value="today">Hoje</SelectItem>
              <SelectItem value="week">Última semana</SelectItem>
              <SelectItem value="month">Último mês</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {filteredSessions.length === 0 ? (
        <Card className="p-8 text-center">
          <History className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {sessions.length === 0 ? 'Nenhuma sessão encontrada' : 'Nenhuma sessão corresponde aos filtros'}
          </h3>
          <p className="text-gray-600">
            {sessions.length === 0
              ? userRole === 'teacher'
                ? 'Suas turmas ainda não realizaram nenhum quiz'
                : 'Você ainda não realizou nenhum quiz'
              : 'Tente ajustar os filtros para encontrar as sessões desejadas'
            }
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredSessions.map((session) => (
            <Card key={session.id} className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {session.topic}
                    </h3>
                    <Badge className={getDifficultyColor(session.difficulty)}>
                      {getDifficultyLabel(session.difficulty)}
                    </Badge>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(session.score)}`}>
                      {session.score}%
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span>
                        {(() => {
                          const dateToUse = session.completed_at || session.created_at;
                          if (!dateToUse) return 'Data não disponível';
                          
                          const date = new Date(dateToUse);
                          if (isNaN(date.getTime())) return 'Data inválida';
                          
                          return format(date, 'dd/MM/yyyy HH:mm', { locale: ptBR });
                        })()}
                      </span>
                    </div>

                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-2" />
                      <span>{Math.round(session.time_taken / 1000 / 60)} minutos</span>
                    </div>

                    <div className="flex items-center">
                      <Target className="h-4 w-4 mr-2" />
                      <span>
                        {session.correct_answers}/{session.total_questions} corretas
                      </span>
                    </div>

                    {userRole === 'teacher' && session.student_name && (
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-2" />
                        <span>{session.student_name}</span>
                      </div>
                    )}
                  </div>

                  {session.class_name && (
                    <div className="mt-2 text-sm text-gray-500">
                      <BookOpen className="h-4 w-4 inline mr-1" />
                      Turma: {session.class_name}
                    </div>
                  )}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleViewDetails(session)}
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Ver Detalhes
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Estatísticas resumidas */}
      {filteredSessions.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo Estatístico</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {filteredSessions.length}
              </div>
              <div className="text-sm text-gray-600">Total de Sessões</div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {(() => {
                  if (filteredSessions.length === 0) return '0%';
                  const avgScore = filteredSessions.reduce((acc, s) => acc + (s.score || 0), 0) / filteredSessions.length;
                  return Math.round(avgScore) + '%';
                })()}
              </div>
              <div className="text-sm text-gray-600">Pontuação Média</div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {(() => {
                  const validSessions = filteredSessions.filter(s => s.time_taken && s.time_taken > 0);
                  if (validSessions.length === 0) return '0min';
                  const avgTimeMs = validSessions.reduce((acc, s) => acc + (s.time_taken || 0), 0) / validSessions.length;
                  return Math.round(avgTimeMs / 1000 / 60) + 'min';
                })()}
              </div>
              <div className="text-sm text-gray-600">Tempo Médio</div>
            </div>

            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {(() => {
                  if (filteredSessions.length === 0) return '0%';
                  const totalCorrect = filteredSessions.reduce((acc, s) => acc + (s.correct_answers || 0), 0);
                  const totalQuestions = filteredSessions.reduce((acc, s) => acc + (s.total_questions || 0), 0);
                  if (totalQuestions === 0) return '0%';
                  return Math.round((totalCorrect / totalQuestions) * 100) + '%';
                })()}
              </div>
              <div className="text-sm text-gray-600">Taxa de Acerto</div>
            </div>
          </div>
        </Card>
      )}

      {/* Modal de Detalhes da Sessão */}
      {selectedSessionForDetails && (
        <SessionDetailsModal
          sessionId={selectedSessionForDetails.id}
          isOpen={!!selectedSessionForDetails}
          onClose={handleCloseDetails}
        />
      )}
    </div>
  );
};