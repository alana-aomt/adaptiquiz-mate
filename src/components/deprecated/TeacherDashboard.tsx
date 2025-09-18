import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  Clock, 
  Target,
  BarChart3,
  Download,
  RefreshCw,
  ArrowLeft
} from "lucide-react";
import { Link } from "react-router-dom";
import { SupabaseService, StudentSession } from "@/services/supabase";
import { useToast } from "@/hooks/use-toast";

interface Statistics {
  totalSessions: number;
  totalStudents: number;
  averageScore: number;
  mostDifficultTopics: Array<{ topic: string; averageScore: number }>;
}

export const TeacherDashboard = () => {
  const [sessions, setSessions] = useState<StudentSession[]>([]);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [sessionsData, statsData] = await Promise.all([
        SupabaseService.getAllSessions(),
        SupabaseService.getStatistics()
      ]);
      
      setSessions(sessionsData);
      setStatistics(statsData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast({
        title: "Erro ao carregar dados",
        description: "Não foi possível carregar os dados do dashboard.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const exportToCSV = () => {
    if (sessions.length === 0) return;

    const headers = [
      'Nome do Aluno',
      'ID do Aluno', 
      'Tópico',
      'Data/Hora',
      'Questões Totais',
      'Acertos',
      'Score',
      'Nível de Proficiência'
    ];

    const csvContent = [
      headers.join(','),
      ...sessions.map(session => [
        `"${session.student_name}"`,
        `"${session.student_id}"`,
        `"${session.topic}"`,
        `"${new Date(session.created_at).toLocaleString('pt-BR')}"`,
        session.total_questions,
        session.correct_answers,
        session.score.toFixed(2),
        `"${session.proficiency_level}"`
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

    toast({
      title: "Dados exportados!",
      description: "O arquivo CSV foi baixado com sucesso."
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getProficiencyBadge = (level: string) => {
    switch (level) {
      case "Avançado": return "bg-green-100 text-green-800";
      case "Intermediário": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-secondary flex items-center justify-center p-4">
        <Card className="p-8 text-center shadow-elegant max-w-md w-full">
          <RefreshCw className="h-12 w-12 mx-auto mb-4 text-primary animate-spin" />
          <h2 className="text-xl font-semibold mb-2">Carregando Dashboard...</h2>
          <p className="text-muted-foreground">
            Buscando dados dos alunos...
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-secondary p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Card className="p-6 shadow-elegant">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">Dashboard do Professor</h1>
                <p className="text-muted-foreground">Monitoramento de performance dos alunos</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link to="/">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Voltar ao Quiz
                </Button>
              </Link>
              <Button onClick={loadData} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                Atualizar
              </Button>
              <Button onClick={exportToCSV} size="sm">
                <Download className="h-4 w-4 mr-2" />
                Exportar CSV
              </Button>
            </div>
          </div>
        </Card>

        {/* Statistics Cards */}
        {statistics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-6 shadow-card">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total de Alunos</p>
                  <p className="text-2xl font-bold">{statistics.totalStudents}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 shadow-card">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-100 rounded-lg">
                  <BookOpen className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Sessões de Quiz</p>
                  <p className="text-2xl font-bold">{statistics.totalSessions}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 shadow-card">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <Target className="h-6 w-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Score Médio</p>
                  <p className="text-2xl font-bold">{statistics.averageScore.toFixed(1)}%</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 shadow-card">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Tópicos Analisados</p>
                  <p className="text-2xl font-bold">{statistics.mostDifficultTopics.length}</p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Most Difficult Topics */}
        {statistics && statistics.mostDifficultTopics.length > 0 && (
          <Card className="p-6 shadow-elegant">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Tópicos que Precisam de Atenção
            </h2>
            <div className="space-y-3">
              {statistics.mostDifficultTopics.map((topic, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-medium">{topic.topic}</p>
                    <Progress 
                      value={topic.averageScore} 
                      className="h-2 mt-1"
                    />
                  </div>
                  <Badge variant="outline" className="ml-4">
                    {topic.averageScore.toFixed(1)}%
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Recent Sessions */}
        <Card className="p-6 shadow-elegant">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Sessões Recentes
          </h2>
          {sessions.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Nenhuma sessão encontrada</p>
              <p className="text-sm text-muted-foreground mt-1">
                Os dados aparecerão aqui quando os alunos começarem a fazer quizzes
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.slice(0, 10).map((session) => (
                <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium">{session.student_name}</h3>
                      <Badge className={getProficiencyBadge(session.proficiency_level)}>
                        {session.proficiency_level}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {session.topic} • {session.correct_answers}/{session.total_questions} acertos
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(session.created_at).toLocaleString('pt-BR')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${getScoreColor(session.score)}`}>
                      {session.score.toFixed(1)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
