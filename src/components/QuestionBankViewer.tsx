import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useQuestionBank } from '@/hooks/useQuestionBank';
import { 
  BookOpen, 
  Search, 
  Filter, 
  Eye, 
  Calendar, 
  Brain, 
  CheckCircle, 
  XCircle,
  RefreshCw,
  Download,
  Database
} from 'lucide-react';

interface QuestionBankViewerProps {
  user: any;
  shouldLoad?: boolean;
}

interface Question {
  id: number;
  topic: string;
  question: string;
  options: string[];
  correct_answer: number;
  difficulty: string;
  explanation: string;
  created_at: string;
}

export const QuestionBankViewer: React.FC<QuestionBankViewerProps> = ({ user, shouldLoad = true }) => {
  const { questions: allQuestions, topics, loading, hasLoaded, loadQuestions } = useQuestionBank();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const itemsPerPage = 50;


  // Filtro local das questões (sem recarregamento)
  const filteredQuestions = useMemo(() => {
    return allQuestions.filter(question => {
      const matchesSearch = searchTerm === '' || 
        question.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
        question.topic.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesTopic = selectedTopic === 'all' || question.topic === selectedTopic;
      const matchesDifficulty = selectedDifficulty === 'all' || question.difficulty === selectedDifficulty;
      
      return matchesSearch && matchesTopic && matchesDifficulty;
    });
  }, [allQuestions, searchTerm, selectedTopic, selectedDifficulty]);

  // Paginação local
  const totalPages = Math.ceil(filteredQuestions.length / itemsPerPage);
  const paginatedQuestions = useMemo(() => {
    if (showAll) {
      return filteredQuestions;
    }
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredQuestions.slice(startIndex, endIndex);
  }, [filteredQuestions, currentPage, itemsPerPage, showAll]);

  // Reset da página quando os filtros mudam
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedTopic, selectedDifficulty]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'hard': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const exportToCSV = () => {
    const csvData = filteredQuestions.map(q => ({
      'ID': q.id,
      'Tópico': q.topic,
      'Pergunta': q.question,
      'Opção A': q.options[0] || '',
      'Opção B': q.options[1] || '',
      'Opção C': q.options[2] || '',
      'Opção D': q.options[3] || '',
      'Resposta Correta': String.fromCharCode(65 + q.correct_answer),
      'Dificuldade': getDifficultyLabel(q.difficulty),
      'Explicação': q.explanation,
      'Data': formatDate(q.created_at)
    }));

    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).map(val => `"${val}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `question_bank_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-2">Carregando questões...</span>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filtros e Controles */}
      <Card className="p-4">
        <div className="space-y-4">
          {/* Primeira linha - Filtros */}
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <span className="text-sm font-medium">Filtros:</span>
            </div>
            
            <Select value={selectedTopic} onValueChange={setSelectedTopic}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Selecionar tópico" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os tópicos</SelectItem>
                {topics.map((topic) => (
                  <SelectItem key={topic} value={topic}>
                    {topic}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Selecionar dificuldade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as dificuldades</SelectItem>
                <SelectItem value="easy">Fácil</SelectItem>
                <SelectItem value="medium">Médio</SelectItem>
                <SelectItem value="hard">Difícil</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Segunda linha - Busca e Ações */}
          <div className="flex flex-col lg:flex-row gap-4">
            <Input
              placeholder="Buscar por pergunta ou tópico..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />

            <div className="flex gap-2">
              <Button
                onClick={() => setShowAll(!showAll)}
                variant={showAll ? "default" : "outline"}
                size="sm"
                className="flex items-center gap-2"
              >
                <Database className="h-4 w-4" />
                {showAll ? "Paginar" : "Mostrar Todas"}
              </Button>
              <Button
                onClick={loadQuestions}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Atualizar
              </Button>
              <Button
                onClick={exportToCSV}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Exportar CSV
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <div>
              <div className="text-2xl font-bold">{allQuestions.length}</div>
              <div className="text-sm text-muted-foreground">Total de Questões</div>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-green-500" />
            <div>
              <div className="text-2xl font-bold">
                {allQuestions.filter(q => q.difficulty === 'easy').length}
              </div>
              <div className="text-sm text-muted-foreground">Fáceis</div>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-yellow-500" />
            <div>
              <div className="text-2xl font-bold">
                {allQuestions.filter(q => q.difficulty === 'medium').length}
              </div>
              <div className="text-sm text-muted-foreground">Médias</div>
            </div>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-red-500" />
            <div>
              <div className="text-2xl font-bold">
                {allQuestions.filter(q => q.difficulty === 'hard').length}
              </div>
              <div className="text-sm text-muted-foreground">Difíceis</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Lista de Questões */}
      <div className="space-y-4">
        {filteredQuestions.length === 0 ? (
          <Card className="p-8 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhuma questão encontrada</h3>
            <p className="text-muted-foreground">
              {allQuestions.length === 0 
                ? 'Ainda não há questões no banco de dados.'
                : 'Nenhuma questão corresponde aos filtros selecionados.'
              }
            </p>
          </Card>
        ) : (
          paginatedQuestions.map((question) => (
            <Card key={question.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  {/* Informações principais */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg flex-shrink-0">
                        <BookOpen className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-medium text-muted-foreground">
                            ID: {question.id}
                          </span>
                          <Badge 
                            variant="outline" 
                            className={getDifficultyColor(question.difficulty)}
                          >
                            {getDifficultyLabel(question.difficulty)}
                          </Badge>
                          <Badge variant="secondary">
                            {question.topic}
                          </Badge>
                        </div>
                        <p className="text-sm quiz-option-text font-medium mb-2">
                          {question.question}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(question.created_at)}
                          </div>
                          <div className="flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" />
                            {String.fromCharCode(65 + question.correct_answer)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Botão de detalhes */}
                  <div className="flex-shrink-0">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedQuestion(question)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Ver Detalhes
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[80vh]">
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            <BookOpen className="h-5 w-5" />
                            Detalhes da Questão
                          </DialogTitle>
                        </DialogHeader>
                        
                        <ScrollArea className="max-h-[60vh]">
                          <div className="space-y-6">
                            {/* Informações da questão */}
                            <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                              <div>
                                <div className="text-sm text-muted-foreground">ID</div>
                                <div className="font-medium">{question.id}</div>
                              </div>
                              <div>
                                <div className="text-sm text-muted-foreground">Tópico</div>
                                <div className="font-medium">{question.topic}</div>
                              </div>
                              <div>
                                <div className="text-sm text-muted-foreground">Dificuldade</div>
                                <Badge 
                                  variant="outline" 
                                  className={getDifficultyColor(question.difficulty)}
                                >
                                  {getDifficultyLabel(question.difficulty)}
                                </Badge>
                              </div>
                              <div>
                                <div className="text-sm text-muted-foreground">Data de Criação</div>
                                <div className="font-medium">{formatDate(question.created_at)}</div>
                              </div>
                            </div>

                            {/* Pergunta */}
                            <div className="space-y-3">
                              <h3 className="text-lg font-semibold">Pergunta</h3>
                              <Card className="p-4">
                                <p className="quiz-option-text">{question.question}</p>
                              </Card>
                            </div>

                            {/* Opções */}
                            <div className="space-y-3">
                              <h3 className="text-lg font-semibold">Opções de Resposta</h3>
                              <div className="space-y-2">
                                {question.options && Array.isArray(question.options) ? question.options.map((option, index) => {
                                  const isCorrect = index === question.correct_answer;
                                  
                                  return (
                                    <div
                                      key={index}
                                      className={`p-3 rounded text-sm ${
                                        isCorrect 
                                          ? 'bg-green-50 border border-green-200 text-green-800' 
                                          : 'bg-gray-50 border border-gray-200'
                                      }`}
                                    >
                                      <div className="flex items-center gap-2">
                                        <span className="font-medium">
                                          {String.fromCharCode(65 + index)}.
                                        </span>
                                        <span className="quiz-option-text flex-1">{option}</span>
                                        {isCorrect && (
                                          <Badge variant="outline" className="text-xs">
                                            Resposta Correta
                                          </Badge>
                                        )}
                                      </div>
                                    </div>
                                  );
                                }) : (
                                  <div className="p-3 text-sm text-muted-foreground bg-gray-50 rounded">
                                    Opções não disponíveis
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Explicação */}
                            {question.explanation && (
                              <div className="space-y-3">
                                <h3 className="text-lg font-semibold">Explicação</h3>
                                <Card className="p-4">
                                  <p className="quiz-option-text">{question.explanation}</p>
                                </Card>
                              </div>
                            )}
                          </div>
                        </ScrollArea>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Paginação */}
      {!showAll && totalPages > 1 && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Mostrando {paginatedQuestions.length} de {filteredQuestions.length} questões
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Anterior
              </Button>
              <span className="text-sm font-medium">
                Página {currentPage} de {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Próxima
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
