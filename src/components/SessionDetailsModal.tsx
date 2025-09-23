import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SupabaseService, StudentSession, ClassQuizSession } from "@/services/supabase";
import { useToast } from "@/hooks/use-toast";
import {
  X,
  User,
  Clock,
  Target,
  CheckCircle,
  XCircle,
  Calendar,
  BookOpen,
  BarChart3,
  AlertCircle,
  Trophy,
  TrendingUp
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface SessionDetailsModalProps {
  sessionId: number | string | null;
  isOpen: boolean;
  onClose: () => void;
}

export const SessionDetailsModal = ({ sessionId, isOpen, onClose }: SessionDetailsModalProps) => {
  const [sessionData, setSessionData] = useState<StudentSession | ClassQuizSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [questionBankData, setQuestionBankData] = useState<any[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && sessionId) {
      loadSessionDetails();
    }
  }, [isOpen, sessionId]);

  const loadSessionDetails = async () => {
    if (!sessionId) return;

    try {
      setLoading(true);
      console.log('🔍 Carregando detalhes da sessão:', sessionId, typeof sessionId);
      // Garantir que sessionId seja um número ou string válido
      const validSessionId = typeof sessionId === 'string' ? parseInt(sessionId) || sessionId : sessionId;
      const { data, error } = await SupabaseService.getSessionDetails(validSessionId);

      if (error) {
        throw new Error(error.message || 'Erro ao carregar detalhes da sessão');
      }

      setSessionData(data);

      // Se temos dados da sessão, tentar buscar opções do question_bank se necessário
      if (data && data.questions) {
        const needsOptions = data.questions.some((q: any) => !q.options || q.options.length === 0);
        if (needsOptions) {
          try {
            const { data: bankData, error: bankError } = await SupabaseService.getQuestionBank({ limit: 100 });
            if (bankError) {
              console.warn('Erro ao carregar question bank:', bankError);
              setQuestionBankData([]);
            } else {
              setQuestionBankData(Array.isArray(bankData) ? bankData : []);
            }
          } catch (bankError) {
            console.warn('Não foi possível carregar question bank:', bankError);
            setQuestionBankData([]);
          }
        }
      }
    } catch (error: any) {
      console.error('Erro ao carregar detalhes da sessão:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os detalhes da sessão.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'dd/MM/yyyy HH:mm', { locale: ptBR });
  };

  const formatDuration = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const remainingSeconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${remainingSeconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    } else {
      return `${remainingSeconds}s`;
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

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getOptionLetter = (index: number) => String.fromCharCode(65 + index);

  // Função para tentar recuperar opções do question_bank
  const getOptionsFromBank = (questionText: string, topic: string) => {
    try {
      if (!Array.isArray(questionBankData) || questionBankData.length === 0) return null;
      
      // Buscar questão similar no banco
      const bankQuestion = questionBankData.find(q => 
        q && q.question && (
          q.question === questionText || 
          q.topic === topic ||
          (questionText && q.question.includes(questionText.substring(0, 50)))
        )
      );
      
      return bankQuestion?.options || null;
    } catch (error) {
      console.warn('Erro ao buscar opções no question bank:', error);
      return null;
    }
  };

  if (!sessionData && !loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Detalhes da Sessão</span>
              <Button onClick={onClose} variant="ghost" size="sm">
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          <div className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Sessão não encontrada
            </h3>
            <p className="text-gray-600">
              Os detalhes desta sessão não puderam ser carregados.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Detalhes da Sessão - {sessionData?.topic}
            </DialogTitle>
            <Button onClick={onClose} variant="ghost" size="sm">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <BarChart3 className="h-8 w-8 animate-spin text-blue-600" />
            <span className="ml-2">Carregando detalhes da sessão...</span>
          </div>
        ) : (
          <ScrollArea className="max-h-[75vh] pr-4">
            <div className="space-y-6">
              {/* Informações Gerais da Sessão */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-blue-600" />
                  Resumo da Sessão
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <User className="h-5 w-5 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-600">Estudante</div>
                        <div className="font-medium">{sessionData?.student_name}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-600">Data/Hora</div>
                        <div className="font-medium">
                          {formatDate(sessionData?.completed_at || sessionData?.end_time || sessionData?.created_at || '')}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-600">Tempo Total</div>
                        <div className="font-medium">
                          {sessionData?.time_taken ? formatDuration(sessionData.time_taken) : 'N/A'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Target className="h-5 w-5 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-600">Dificuldade</div>
                        <Badge className={getDifficultyColor(sessionData?.difficulty || '')}>
                          {getDifficultyLabel(sessionData?.difficulty || '')}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="h-5 w-5 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-600">Pontuação Final</div>
                        <div className={`text-2xl font-bold ${getScoreColor(sessionData?.score || 0)}`}>
                          {sessionData?.score?.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-gray-500" />
                      <div>
                        <div className="text-sm text-gray-600">Acertos</div>
                        <div className="font-medium">
                          {sessionData?.correct_answers}/{sessionData?.total_questions}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Questões Detalhadas */}
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-blue-600" />
                  Questões e Respostas ({sessionData?.questions?.length || 0} questões)
                </h3>

                {sessionData?.questions && sessionData.questions.length > 0 ? (
                  <div className="space-y-4">
                    {sessionData.questions.map((questionData, index) => (
                      <Card key={questionData.question_id || index} className="p-4 border-l-4 border-l-gray-200">
                        <div className="space-y-3">
                          {/* Header da Questão */}
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline" className="text-xs">
                                  Questão {index + 1}
                                </Badge>
                                <Badge className={getDifficultyColor(questionData.difficulty)}>
                                  {getDifficultyLabel(questionData.difficulty)}
                                </Badge>
                                {questionData.time_spent && (
                                  <Badge variant="secondary" className="text-xs">
                                    <Clock className="h-3 w-3 mr-1" />
                                    {questionData.time_spent ? formatDuration(questionData.time_spent) : 'N/A'}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm font-medium text-gray-900 mb-3">
                                {questionData.question}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              {questionData.correct ? (
                                <Badge className="bg-green-100 text-green-800">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Correto
                                </Badge>
                              ) : (
                                <Badge className="bg-red-100 text-red-800">
                                  <XCircle className="h-3 w-3 mr-1" />
                                  Incorreto
                                </Badge>
                              )}
                            </div>
                          </div>

                          {/* Opções de Resposta */}
                          <div className="space-y-2">
                            {(() => {
                              let options: string[] = [];
                              let explanation: string = '';

                              // Check if questionData has options directly
                              if (Array.isArray((questionData as any).options)) {
                                options = (questionData as any).options;
                              }
                              // Check if it's nested in question object
                              else if (questionData.question && typeof questionData.question === 'object' &&
                                       'options' in questionData.question &&
                                       Array.isArray((questionData.question as any).options)) {
                                options = (questionData.question as any).options;
                              }

                              // Get explanation
                              if ((questionData as any).explanation) {
                                explanation = (questionData as any).explanation;
                              }

                              // Se não temos opções, tentar recuperar do question_bank
                              if (options.length === 0) {
                                try {
                                  const bankOptions = getOptionsFromBank(questionData.question, sessionData?.topic || '');
                                  if (bankOptions && Array.isArray(bankOptions) && bankOptions.length > 0) {
                                    options = bankOptions;
                                  } else {
                                    // Fallback: mostrar opções genéricas
                                    const expectedOptions = 4; // Assumindo 4 opções por padrão
                                    options = Array.from({ length: expectedOptions }, (_, i) => 
                                      `Opção ${getOptionLetter(i)}`
                                    );
                                  }
                                } catch (error) {
                                  console.warn('Erro ao recuperar opções do question bank:', error);
                                  // Fallback: mostrar opções genéricas
                                  const expectedOptions = 4;
                                  options = Array.from({ length: expectedOptions }, (_, i) => 
                                    `Opção ${getOptionLetter(i)}`
                                  );
                                }
                              }

                              return (
                                <div className="space-y-3">
                                  {/* Opções */}
                                  <div className="space-y-2">
                                    {options.map((option: string, optionIndex: number) => {
                                      const isSelected = optionIndex === questionData.selected_answer;
                                      const isCorrect = optionIndex === questionData.correct_answer;

                                      return (
                                        <div
                                          key={optionIndex}
                                          className={`p-3 rounded-lg border text-sm ${
                                            isSelected && isCorrect
                                              ? 'bg-green-50 border-green-200 text-green-800'
                                              : isSelected && !isCorrect
                                              ? 'bg-red-50 border-red-200 text-red-800'
                                              : isCorrect
                                              ? 'bg-blue-50 border-blue-200 text-blue-800'
                                              : 'bg-gray-50 border-gray-200'
                                          }`}
                                        >
                                          <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                              <span className="font-medium">
                                                {getOptionLetter(optionIndex)}.
                                              </span>
                                              <span>{option}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                              {isSelected && (
                                                <Badge variant="outline" className="text-xs">
                                                  Selecionada
                                                </Badge>
                                              )}
                                              {isCorrect && (
                                                <Badge variant="outline" className="text-xs text-green-600">
                                                  Correta
                                                </Badge>
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>

                                  {/* Feedback/Explicação */}
                                  {explanation && (
                                    <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                      <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4" />
                                        Explicação
                                      </h4>
                                      <p className="text-sm text-blue-800 leading-relaxed">
                                        {explanation}
                                      </p>
                                    </div>
                                  )}

                                  {/* Aviso se as opções não estão disponíveis */}
                                  {options.length > 0 && options.every(opt => opt.startsWith('Opção ')) && (
                                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                      <p className="text-sm text-yellow-800">
                                        <AlertCircle className="h-4 w-4 inline mr-2" />
                                        As alternativas completas não estão disponíveis para esta sessão. 
                                        Apenas as letras das opções são mostradas.
                                      </p>
                                    </div>
                                  )}
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-900 mb-2">
                      Detalhes das questões não disponíveis
                    </h4>
                    <p className="text-gray-600">
                      Os detalhes das questões desta sessão não foram encontrados.
                    </p>
                  </div>
                )}
              </Card>
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
};