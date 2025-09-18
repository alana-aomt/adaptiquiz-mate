import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SupabaseService, ClassQuizSession } from "@/services/supabase";
import { useToast } from "@/hooks/use-toast";
import {
  X,
  Users,
  Trophy,
  Target,
  Clock,
  TrendingUp,
  TrendingDown,
  BarChart3,
  CheckCircle,
  AlertCircle,
  Download,
  Calendar,
  User
} from "lucide-react";

interface QuizResultsModalProps {
  quizId: number;
  quizTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

interface QuizStatistics {
  totalAttempts: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  completionRate: number;
  studentsParticipated: number;
}

export const QuizResultsModal = ({ quizId, quizTitle, isOpen, onClose }: QuizResultsModalProps) => {
  const [results, setResults] = useState<ClassQuizSession[]>([]);
  const [statistics, setStatistics] = useState<QuizStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && quizId) {
      loadQuizResults();
    }
  }, [isOpen, quizId]);

  const loadQuizResults = async () => {
    try {
      setLoading(true);

      const [resultsResponse, statisticsResponse] = await Promise.all([
        SupabaseService.getQuizResults(quizId),
        SupabaseService.getQuizStatistics(quizId)
      ]);

      if (resultsResponse.error) {
        throw new Error(resultsResponse.error.message || 'Erro ao carregar resultados');
      }

      setResults(resultsResponse.data || []);
      setStatistics(statisticsResponse);

    } catch (error: any) {
      console.error('Erro ao carregar resultados:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os resultados do quiz.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 60) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const exportToCSV = () => {
    if (results.length === 0) return;

    const headers = [
      'Aluno',
      'Pontuação (%)',
      'Questões Totais',
      'Acertos',
      'Tempo Início',
      'Tempo Fim',
      'Data'
    ];

    const csvContent = [
      headers.join(','),
      ...results.map(result => [
        `"${result.student_name}"`,
        result.score.toFixed(1),
        result.total_questions,
        result.correct_answers,
        `"${formatDate(result.start_time)}"`,
        `"${formatDate(result.end_time)}"`,
        `"${formatDate(result.created_at || result.start_time)}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `resultados_${quizTitle.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-bold">
              Resultados: {quizTitle}
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Button
                onClick={exportToCSV}
                variant="outline"
                size="sm"
                disabled={results.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Exportar CSV
              </Button>
              <Button onClick={onClose} variant="ghost" size="sm">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <BarChart3 className="h-8 w-8 animate-spin text-blue-600" />
            <span className="ml-2">Carregando resultados...</span>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Estatísticas Resumidas */}
            {statistics && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <Card className="p-4 text-center">
                  <div className="flex flex-col items-center">
                    <Users className="h-5 w-5 text-blue-600 mb-2" />
                    <div className="text-2xl font-bold text-blue-600">
                      {statistics.studentsParticipated}
                    </div>
                    <div className="text-xs text-gray-600">Estudantes</div>
                  </div>
                </Card>

                <Card className="p-4 text-center">
                  <div className="flex flex-col items-center">
                    <Target className="h-5 w-5 text-green-600 mb-2" />
                    <div className="text-2xl font-bold text-green-600">
                      {statistics.totalAttempts}
                    </div>
                    <div className="text-xs text-gray-600">Tentativas</div>
                  </div>
                </Card>

                <Card className="p-4 text-center">
                  <div className="flex flex-col items-center">
                    <BarChart3 className="h-5 w-5 text-purple-600 mb-2" />
                    <div className="text-2xl font-bold text-purple-600">
                      {statistics.averageScore.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-600">Média</div>
                  </div>
                </Card>

                <Card className="p-4 text-center">
                  <div className="flex flex-col items-center">
                    <TrendingUp className="h-5 w-5 text-green-600 mb-2" />
                    <div className="text-2xl font-bold text-green-600">
                      {statistics.highestScore.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-600">Maior Nota</div>
                  </div>
                </Card>

                <Card className="p-4 text-center">
                  <div className="flex flex-col items-center">
                    <TrendingDown className="h-5 w-5 text-red-600 mb-2" />
                    <div className="text-2xl font-bold text-red-600">
                      {statistics.lowestScore.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-600">Menor Nota</div>
                  </div>
                </Card>

                <Card className="p-4 text-center">
                  <div className="flex flex-col items-center">
                    <CheckCircle className="h-5 w-5 text-blue-600 mb-2" />
                    <div className="text-2xl font-bold text-blue-600">
                      {statistics.completionRate.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-600">Conclusão</div>
                  </div>
                </Card>
              </div>
            )}

            {/* Lista de Resultados */}
            {results.length === 0 ? (
              <Card className="p-8 text-center">
                <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Nenhum resultado encontrado
                </h3>
                <p className="text-gray-600">
                  Este quiz ainda não foi realizado por nenhum aluno.
                </p>
              </Card>
            ) : (
              <Card className="overflow-hidden">
                <div className="px-6 py-4 border-b bg-gray-50">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Resultados Detalhados ({results.length} tentativas)
                  </h3>
                </div>
                <div className="divide-y divide-gray-200">
                  {results.map((result, index) => (
                    <div key={result.id || index} className="p-6 hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="flex-shrink-0">
                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <User className="h-5 w-5 text-blue-600" />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">
                              {result.student_name}
                            </p>
                            <div className="flex items-center mt-1 text-sm text-gray-500">
                              <Calendar className="h-4 w-4 mr-1" />
                              <span>{formatDate(result.created_at || result.start_time)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center space-x-6">
                          <div className="text-center">
                            <div className={`text-lg font-bold ${getScoreColor(result.score)}`}>
                              {result.score.toFixed(1)}%
                            </div>
                            <div className="text-xs text-gray-500">Pontuação</div>
                          </div>

                          <div className="text-center">
                            <div className="text-lg font-semibold text-gray-900">
                              {result.correct_answers}/{result.total_questions}
                            </div>
                            <div className="text-xs text-gray-500">Acertos</div>
                          </div>

                          <div className="text-center">
                            <Badge className={getScoreBadgeColor(result.score)}>
                              {result.score >= 80 ? 'Excelente' :
                               result.score >= 60 ? 'Bom' : 'Precisa Melhorar'}
                            </Badge>
                          </div>

                          {result.start_time && result.end_time && (
                            <div className="text-center">
                              <div className="text-sm font-medium text-gray-900">
                                {Math.round((new Date(result.end_time).getTime() - new Date(result.start_time).getTime()) / 60000)}min
                              </div>
                              <div className="text-xs text-gray-500">Duração</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};