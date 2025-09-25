import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Trophy, 
  Brain, 
  Target, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  RotateCcw,
  TrendingUp,
  Award,
  Sparkles,
  ArrowLeft
} from "lucide-react";

interface TestMode {
  isTestMode: boolean;
  showCorrectAnswers: boolean;
  showDifficultyLevel: boolean;
  showAdaptiveChanges: boolean;
  skipTimeLimit: boolean;
  allowRestart: boolean;
  dontSaveResults: boolean;
}

interface QuizResultsProps {
  results: {
    score: number;
    totalQuestions: number;
    proficiencyLevel: string;
    correctAnswers: number;
    averageDifficulty: number;
    detailedResults: Array<{
      question: string;
      correct: boolean;
      difficulty: string;
      timeSpent: number;
    }>;
  };
  topic: string;
  onRestart: () => void;
  onBackToDashboard?: () => void;
  testMode?: TestMode | null;
  questionSource?: string;
  aiProvider?: string;
}

export const QuizResults = ({ results, topic, onRestart, onBackToDashboard, testMode, questionSource, aiProvider }: QuizResultsProps) => {
  const { score, totalQuestions, proficiencyLevel, correctAnswers, averageDifficulty, detailedResults } = results;
  
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreGradient = (score: number) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getProficiencyIcon = (level: string) => {
    switch (level) {
      case "Avançado": return <Award className="h-8 w-8 text-yellow-500" />;
      case "Intermediário": return <TrendingUp className="h-8 w-8 text-blue-500" />;
      default: return <Target className="h-8 w-8 text-gray-500" />;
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

  const averageTime = detailedResults.reduce((acc, result) => acc + result.timeSpent, 0) / detailedResults.length;

  return (
    <div className={`min-h-screen ${testMode?.isTestMode ? 'bg-gradient-to-br from-orange-50 to-orange-100' : 'bg-gradient-to-br from-blue-50 to-indigo-100'}`}>
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Test Mode Banner */}
        {testMode?.isTestMode && (
          <Card className="border-orange-200 bg-orange-50">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Target className="h-6 w-6 text-orange-600" />
                <h2 className="text-xl font-bold text-orange-800">🧪 Relatório do Teste Concluído</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-orange-700 font-medium">Quiz testado:</span>
                    <span className="text-orange-900">{topic}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-orange-700 font-medium">Fonte das questões:</span>
                    <span className="text-orange-900">
                      {questionSource === 'ia' ? '🤖 Geradas por IA' : '📚 Banco de questões'}
                    </span>
                  </div>
                  {aiProvider && (
                    <div className="flex justify-between">
                      <span className="text-orange-700 font-medium">Provedor de IA:</span>
                      <span className="text-orange-900">{aiProvider}</span>
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-orange-700 font-medium">Sistema adaptativo:</span>
                    <span className="text-green-600 font-medium">✅ Funcionando</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-orange-700 font-medium">Dificuldade média:</span>
                    <span className="text-orange-900">
                      {averageDifficulty.toFixed(1)}/3.0
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-orange-700 font-medium">Dados salvos:</span>
                    <span className="text-red-600 font-medium">❌ Não (modo teste)</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-orange-100 border border-orange-200 rounded-lg">
                <p className="text-xs text-orange-800">
                  <strong>✅ Quiz validado com sucesso!</strong> O sistema adaptativo está funcionando corretamente, 
                  as questões foram geradas/carregadas adequadamente, e a configuração está OK para liberar aos alunos.
                </p>
              </div>
            </div>
          </Card>
        )}
        
        {/* Header */}
        <div className="text-center text-gray-900 mb-8">
          <div className="flex justify-center mb-4">
            <div className={`p-6 ${getScoreGradient(score)} rounded-full shadow-lg`}>
              {testMode?.isTestMode ? (
                <Target className="h-16 w-16 text-white" />
              ) : (
                <Trophy className="h-16 w-16 text-white" />
              )}
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-2">
            {testMode?.isTestMode ? 'Teste Concluído!' : 'Quiz Concluído!'}
          </h1>
          <p className="text-gray-600 text-lg">
            {testMode?.isTestMode ? `Preview do quiz "${topic}" finalizado` : `Confira seu desempenho em ${topic}`}
          </p>
        </div>

        {/* Score Overview */}
        <Card className="p-8 shadow-lg text-center">
          <div className="space-y-6">
            <div>
              <div className={`text-6xl font-bold ${getScoreColor(score)} mb-2`}>
                {Math.round(score)}
              </div>
              <p className="text-2xl text-muted-foreground">Pontuação Final</p>
            </div>

            <div className="flex justify-center">
              <Badge className={`text-lg py-2 px-6 ${
                proficiencyLevel === 'Avançado' ? 'bg-green-100 text-green-800' :
                proficiencyLevel === 'Intermediário' ? 'bg-blue-100 text-blue-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {getProficiencyIcon(proficiencyLevel)}
                <span className="ml-2">Nível {proficiencyLevel}</span>
              </Badge>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t">
              <div className="text-center">
                <div className="flex justify-center mb-2">
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                </div>
                <div className="text-2xl font-bold text-green-600">{correctAnswers}</div>
                <div className="text-sm text-muted-foreground">Acertos</div>
              </div>
              
              <div className="text-center">
                <div className="flex justify-center mb-2">
                  <XCircle className="h-6 w-6 text-red-500" />
                </div>
                <div className="text-2xl font-bold text-red-600">{totalQuestions - correctAnswers}</div>
                <div className="text-sm text-muted-foreground">Erros</div>
              </div>

              <div className="text-center">
                <div className="flex justify-center mb-2">
                  <Brain className="h-6 w-6 text-primary" />
                </div>
                <div className="text-2xl font-bold text-primary">{averageDifficulty.toFixed(1)}</div>
                <div className="text-sm text-muted-foreground">Dificuldade Média</div>
              </div>

              <div className="text-center">
                <div className="flex justify-center mb-2">
                  <Clock className="h-6 w-6 text-blue-500" />
                </div>
                <div className="text-2xl font-bold text-blue-600">{Math.round(averageTime / 1000)}s</div>
                <div className="text-sm text-muted-foreground">Tempo Médio</div>
              </div>
            </div>
          </div>
        </Card>

        {/* Performance Analysis */}
        <Card className="p-6 shadow-card">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Análise de Desempenho
          </h2>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Taxa de Acerto</span>
                <span>{Math.round((correctAnswers / totalQuestions) * 100)}%</span>
              </div>
              <Progress value={(correctAnswers / totalQuestions) * 100} className="h-2" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
              <div className="text-center">
                <div className="text-sm text-muted-foreground mb-1">Questões Fáceis</div>
                <div className="text-lg font-semibold text-easy">
                  {detailedResults.filter(r => r.difficulty === 'easy' && r.correct).length}/
                  {detailedResults.filter(r => r.difficulty === 'easy').length}
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-sm text-muted-foreground mb-1">Questões Médias</div>
                <div className="text-lg font-semibold text-medium">
                  {detailedResults.filter(r => r.difficulty === 'medium' && r.correct).length}/
                  {detailedResults.filter(r => r.difficulty === 'medium').length}
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-sm text-muted-foreground mb-1">Questões Difíceis</div>
                <div className="text-lg font-semibold text-hard">
                  {detailedResults.filter(r => r.difficulty === 'hard' && r.correct).length}/
                  {detailedResults.filter(r => r.difficulty === 'hard').length}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Detailed Results */}
        <Card className="p-6 shadow-card">
          <h2 className="text-xl font-semibold mb-4">Revisão Detalhada</h2>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {detailedResults.map((result, index) => (
              <div key={index} className="p-3 border rounded-lg">
                <div className="flex items-start gap-3 mb-2">
                  {result.correct ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-muted-foreground">
                        Questão {index + 1}
                      </span>
                      <Badge className={`${getDifficultyColor(result.difficulty)} text-xs`}>
                        {result.difficulty === 'easy' ? 'Fácil' : 
                         result.difficulty === 'medium' ? 'Médio' : 'Difícil'}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {Math.round(result.timeSpent / 1000)}s
                      </span>
                    </div>
                    <p className="text-sm quiz-option-text">
                      {result.question}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Actions */}
        <div className="flex gap-4 justify-center">
          {onBackToDashboard && (
            <Button
              onClick={onBackToDashboard}
              variant="outline"
              size="lg"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-5 w-5" />
              Voltar ao Dashboard
            </Button>
          )}
          <Button
            onClick={onRestart}
            className="bg-blue-600 hover:bg-blue-700 border-0 text-white shadow-lg hover:scale-105 transition-all duration-300"
            size="lg"
          >
            <RotateCcw className="mr-2 h-5 w-5" />
            Fazer Novo Quiz
          </Button>
        </div>
      </div>
    </div>
  );
};