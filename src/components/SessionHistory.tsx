import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useSessionHistory } from '@/hooks/useSessionHistory';
import { Calendar, Clock, User, BookOpen, CheckCircle, XCircle, Eye, Filter } from 'lucide-react';

interface SessionHistoryProps {
  user: any;
  shouldLoad?: boolean;
}

interface QuestionDetail {
  id: number;
  question: string;
  options: string[];
  correct_answer: number;
  user_answer?: number;
  is_correct?: boolean;
  difficulty: string;
}

export const SessionHistory: React.FC<SessionHistoryProps> = React.memo(({ user, shouldLoad = true }) => {
  const { sessions, classes, loading, hasLoaded, loadDataWithUser } = useSessionHistory();
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSession, setSelectedSession] = useState<ClassQuizSession | null>(null);

  useEffect(() => {
    if (shouldLoad && user?.id && !hasLoaded) {
      loadDataWithUser(user.id);
    }
  }, [shouldLoad, user?.id, hasLoaded, loadDataWithUser]);

  const filteredSessions = sessions.filter(session => {
    const matchesClass = selectedClass === 'all' || session.class_id.toString() === selectedClass;
    const matchesSearch = searchTerm === '' || 
      session.student_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.topic.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesClass && matchesSearch;
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 80) return 'default';
    if (score >= 60) return 'secondary';
    return 'destructive';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'hard': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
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

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-2">Carregando sessões...</span>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <span className="text-sm font-medium">Filtros:</span>
          </div>
          
          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Selecionar turma" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as turmas</SelectItem>
              {classes.map((cls) => (
                <SelectItem key={cls.id} value={cls.id.toString()}>
                  {cls.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            placeholder="Buscar por aluno ou tópico..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1"
          />
        </div>
      </Card>

      {/* Lista de Sessões */}
      <div className="space-y-4">
        {filteredSessions.length === 0 ? (
          <Card className="p-8 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhuma sessão encontrada</h3>
            <p className="text-muted-foreground">
              {sessions.length === 0 
                ? 'Ainda não há sessões de quiz registradas.'
                : 'Nenhuma sessão corresponde aos filtros selecionados.'
              }
            </p>
          </Card>
        ) : (
          filteredSessions.map((session) => {
            const classInfo = classes.find(c => c.id === session.class_id);
            const questions = session.questions && typeof session.questions === 'object' 
              ? (Array.isArray(session.questions) ? session.questions : [session.questions]) as QuestionDetail[]
              : [];
            
            return (
              <Card key={session.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    {/* Informações principais */}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{session.student_name}</span>
                        <Badge variant="outline" className="text-xs">
                          {classInfo?.name || `Turma ${session.class_id}`}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{session.topic}</span>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {formatDate(session.start_time)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {Math.round((new Date(session.end_time).getTime() - new Date(session.start_time).getTime()) / 1000 / 60)} min
                        </div>
                      </div>
                    </div>

                    {/* Estatísticas */}
                    <div className="flex flex-col sm:flex-row items-end gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary">
                          {session.correct_answers}/{session.total_questions}
                        </div>
                        <div className="text-xs text-muted-foreground">Acertos</div>
                      </div>
                      
                      <div className="text-center">
                        <Badge 
                          variant={getScoreBadgeVariant(session.score)} 
                          className="text-lg px-3 py-1"
                        >
                          {session.score.toFixed(1)}%
                        </Badge>
                        <div className="text-xs text-muted-foreground mt-1">Pontuação</div>
                      </div>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedSession(session)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            Ver Detalhes
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh]">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <BookOpen className="h-5 w-5" />
                              Detalhes da Sessão
                            </DialogTitle>
                          </DialogHeader>
                          
                          <ScrollArea className="max-h-[60vh]">
                            <div className="space-y-6">
                              {/* Informações da sessão */}
                              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                                <div>
                                  <div className="text-sm text-muted-foreground">Aluno</div>
                                  <div className="font-medium">{session.student_name}</div>
                                </div>
                                <div>
                                  <div className="text-sm text-muted-foreground">Turma</div>
                                  <div className="font-medium">{classInfo?.name || `Turma ${session.class_id}`}</div>
                                </div>
                                <div>
                                  <div className="text-sm text-muted-foreground">Tópico</div>
                                  <div className="font-medium">{session.topic}</div>
                                </div>
                                <div>
                                  <div className="text-sm text-muted-foreground">Data/Hora</div>
                                  <div className="font-medium">{formatDate(session.start_time)}</div>
                                </div>
                                <div>
                                  <div className="text-sm text-muted-foreground">Duração</div>
                                  <div className="font-medium">
                                    {Math.round((new Date(session.end_time).getTime() - new Date(session.start_time).getTime()) / 1000 / 60)} minutos
                                  </div>
                                </div>
                                <div>
                                  <div className="text-sm text-muted-foreground">Nível de Proficiência</div>
                                  <Badge variant="outline">{session.proficiency_level}</Badge>
                                </div>
                              </div>

                              {/* Resumo de pontuação */}
                              <div className="text-center p-4 bg-primary/5 rounded-lg">
                                <div className="text-3xl font-bold text-primary mb-2">
                                  {session.score.toFixed(1)}%
                                </div>
                                <div className="text-lg text-muted-foreground">
                                  {session.correct_answers} de {session.total_questions} questões corretas
                                </div>
                              </div>

                              {/* Questões */}
                              <div className="space-y-4">
                                <h3 className="text-lg font-semibold">Questões e Respostas</h3>
                                {questions && Array.isArray(questions) ? questions.map((question, index) => (
                                  <Card key={`question-${index}-${question.id || 'no-id'}`} className="p-4">
                                    <div className="space-y-3">
                                      <div className="flex items-start justify-between gap-2">
                                        <div className="flex-1">
                                          <div className="flex items-center gap-2 mb-2">
                                            <span className="font-medium">Questão {index + 1}</span>
                                            <Badge 
                                              variant="outline" 
                                              className={getDifficultyColor(question.difficulty)}
                                            >
                                              {getDifficultyLabel(question.difficulty)}
                                            </Badge>
                                          </div>
                                          <p className="text-sm mb-3">{question.question}</p>
                                        </div>
                                        <div className="flex-shrink-0">
                                          {question.is_correct ? (
                                            <CheckCircle className="h-5 w-5 text-green-500" />
                                          ) : (
                                            <XCircle className="h-5 w-5 text-red-500" />
                                          )}
                                        </div>
                                      </div>

                                      <div className="space-y-2">
                                        {question.options && Array.isArray(question.options) ? question.options.map((option, optionIndex) => {
                                          const isCorrect = optionIndex === question.correct_answer;
                                          const isUserAnswer = optionIndex === question.user_answer;
                                          
                                          return (
                                            <div
                                              key={optionIndex}
                                              className={`p-2 rounded text-sm ${
                                                isCorrect 
                                                  ? 'bg-green-50 border border-green-200 text-green-800' 
                                                  : isUserAnswer 
                                                    ? 'bg-red-50 border border-red-200 text-red-800'
                                                    : 'bg-gray-50 border border-gray-200'
                                              }`}
                                            >
                                              <div className="flex items-center gap-2">
                                                <span className="font-medium">
                                                  {String.fromCharCode(65 + optionIndex)}.
                                                </span>
                                                <span>{option}</span>
                                                {isCorrect && (
                                                  <Badge variant="outline" className="ml-auto text-xs">
                                                    Resposta Correta
                                                  </Badge>
                                                )}
                                                {isUserAnswer && !isCorrect && (
                                                  <Badge variant="destructive" className="ml-auto text-xs">
                                                    Sua Resposta
                                                  </Badge>
                                                )}
                                              </div>
                                            </div>
                                          );
                                        }) : (
                                          <div className="p-2 text-sm text-muted-foreground">
                                            Opções não disponíveis
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </Card>
                                )) : (
                                  <div className="p-4 text-center text-muted-foreground">
                                    Questões não disponíveis
                                  </div>
                                )}
                              </div>
                            </div>
                          </ScrollArea>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
});

SessionHistory.displayName = 'SessionHistory';
