import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Brain, Clock, TrendingUp, TrendingDown, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { createAIService, type AIProvider } from "@/services/aiService";
import { SupabaseService } from "@/services/supabase";
import { debugLog } from "@/utils/debug";

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation?: string;
}

interface QuizProps {
  topic: string;
  questionCount: number;
  initialDifficulty: string;
  studentName: string;
  studentId: string;
  onComplete: (results: QuizResults) => void;
  isPreConfigured?: boolean;
  quizId?: number;
  classId?: number;
  aiProvider?: AIProvider;
  questionSource?: 'generate' | 'bank';
}

interface QuizResults {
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
}

// Função para calcular similaridade entre duas strings
const calculateSimilarity = (str1: string, str2: string): number => {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;

  if (longer.length === 0) {
    return 1.0;
  }

  const editDistance = levenshteinDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
};

// Função para calcular distância de Levenshtein
const levenshteinDistance = (str1: string, str2: string): number => {
  const matrix = [];
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[str2.length][str1.length];
};

export const Quiz = ({ topic, questionCount, initialDifficulty, studentName, studentId, onComplete, isPreConfigured = false, quizId, classId, aiProvider, questionSource = 'generate' }: QuizProps) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [answers, setAnswers] = useState<Array<{
    questionId: number;
    selectedAnswer: number;
    correct: boolean;
    difficulty: string;
    timeSpent: number;
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [currentDifficulty, setCurrentDifficulty] = useState<'easy' | 'medium' | 'hard'>(initialDifficulty as any);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [sessionStartTime] = useState(new Date().toISOString());
  const [nextQuestionId, setNextQuestionId] = useState(1);
  const [aiService] = useState(() => {
    try {
      const service = createAIService(aiProvider);
      debugLog.log('✅ Serviço de IA criado:', service.getProvider());
      return service;
    } catch (error) {
      console.error('❌ Erro ao criar serviço de IA:', error);
      throw error;
    }
  });
  const [error, setError] = useState<string | null>(null);
  const [canContinue, setCanContinue] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    debugLog.log('🔄 useEffect executado:', { isPreConfigured, topic, questionCount });
    if (isPreConfigured) {
      debugLog.log('📚 Carregando questões pré-configuradas...');
      loadPreConfiguredQuestions();
    } else {
      debugLog.log('🤖 Gerando questões iniciais via OpenAI...');
      generateInitialQuestions();
    }
  }, [isPreConfigured]);

  const loadPreConfiguredQuestions = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Importar SupabaseService
      const { SupabaseService } = await import('@/services/supabase');
      
      // Verificar a fonte das questões baseada na configuração
      if (questionSource === 'bank') {
        debugLog.log('📚 Buscando questões do banco de dados...');
        
        // Buscar questões do banco de dados para o tópico
        const { data, error } = await SupabaseService.getQuestionBank({
          topic: topic,
          difficulty: undefined,
          search: undefined,
          page: 1,
          limit: questionCount
        });
        
        if (error) {
          throw new Error(error.message || 'Erro ao carregar questões do banco de dados');
        }
        
        if (!data?.questions || data.questions.length === 0) {
          debugLog.log('⚠️ Nenhuma questão encontrada no banco. Gerando novas questões...');
          toast({
            title: "Aviso",
            description: "Nenhuma questão encontrada no banco. Gerando novas questões via IA...",
            variant: "destructive"
          });
          
          // Se não há questões no banco, gerar via IA
          const generatedQuestions = await aiService.generateQuestions(
            topic,
            questionCount,
            initialDifficulty as any
          );

          debugLog.log('✅ Questões geradas via IA:', generatedQuestions.length);
          
          // Salvar as questões geradas no banco de dados
          const questionsToSave = generatedQuestions.map(q => ({
            topic: topic,
            question: q.question,
            options: q.options,
            correct_answer: q.correctAnswer,
            difficulty: q.difficulty,
            explanation: q.explanation || ''
          }));
          
          const { data: savedQuestions, error: saveError } = await SupabaseService.saveQuestionsToDatabase(questionsToSave);
          
          if (saveError) {
            console.warn('Erro ao salvar questões no banco:', saveError);
          } else {
            debugLog.log('✅ Questões salvas no banco de dados:', savedQuestions?.length);
          }
          
          // Usar as questões geradas
          const questionsWithIds = generatedQuestions.map((q, index) => ({
            ...q,
            id: nextQuestionId + index
          }));
          
          setQuestions(questionsWithIds);
          setNextQuestionId(nextQuestionId + generatedQuestions.length);
          setQuestionStartTime(Date.now());
          
          toast({
            title: "Questões geradas com sucesso!",
            description: `${generatedQuestions.length} questões sobre ${topic} foram geradas e salvas no banco de dados.`
          });
          
          setLoading(false);
          return;
        }
        
        // Selecionar aleatoriamente o número de questões solicitado
        const availableQuestions = data.questions;
        const selectedQuestions = availableQuestions
          .sort(() => Math.random() - 0.5)
          .slice(0, questionCount)
          .map((q, index) => ({
            id: q.id,
            question: q.question,
            options: q.options,
            correctAnswer: q.correct_answer,
            difficulty: q.difficulty,
            explanation: q.explanation || '',
            topic: q.topic
          }));
        
        setQuestions(selectedQuestions);
        setQuestionStartTime(Date.now());
        
        toast({
          title: "Questões carregadas com sucesso!",
          description: `${selectedQuestions.length} questões sobre ${topic} foram carregadas do banco de dados.`
        });
        
      } else {
        // questionSource === 'generate' - Gerar via IA
        debugLog.log('🤖 Gerando novas questões via IA...');
        
        try {
          const generatedQuestions = await aiService.generateQuestions(
            topic,
            questionCount,
            initialDifficulty as any
          );

          debugLog.log('✅ Questões geradas via IA:', generatedQuestions.length);
          
          // Salvar as questões geradas no banco de dados
          const questionsToSave = generatedQuestions.map(q => ({
            topic: topic,
            question: q.question,
            options: q.options,
            correct_answer: q.correctAnswer,
            difficulty: q.difficulty,
            explanation: q.explanation || ''
          }));
          
          debugLog.log('📋 Dados para salvar:', questionsToSave);
          
          const { data: savedQuestions, error: saveError } = await SupabaseService.saveQuestionsToDatabase(questionsToSave);
          
          if (saveError) {
            console.warn('Erro ao salvar questões no banco:', saveError);
          } else {
            debugLog.log('✅ Questões salvas no banco de dados:', savedQuestions?.length);
          }
          
          // Usar as questões geradas
          const questionsWithIds = generatedQuestions.map((q, index) => ({
            ...q,
            id: nextQuestionId + index
          }));
          
          setQuestions(questionsWithIds);
          setNextQuestionId(nextQuestionId + generatedQuestions.length);
          setQuestionStartTime(Date.now());
          
          toast({
            title: "Questões geradas com sucesso!",
            description: `${generatedQuestions.length} questões sobre ${topic} foram geradas via IA.`
          });
          
        } catch (aiError) {
          console.error('❌ Erro ao gerar questões via IA:', aiError);
          setError(`Erro ao gerar questões: ${aiError.message}`);

          toast({
            title: "Erro ao gerar questões",
            description: `Não foi possível gerar questões via IA: ${aiError.message}`,
            variant: "destructive"
          });
        }
      }
      
    } catch (error: any) {
      const errorMessage = error.message || "Erro desconhecido ao carregar questões";
      setError(errorMessage);
      
      toast({
        title: "Erro ao carregar questões",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const generateInitialQuestions = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const { SupabaseService } = await import('@/services/supabase');
      let questionsToUse: Question[] = [];

      // Verificar a fonte das questões
      if (questionSource === 'bank') {
        debugLog.log('📚 Buscando questões do banco de dados...');
        
        // Buscar questões do banco
        const { data: bankQuestions, error: bankError } = await SupabaseService.getQuestionBank({
          topic: topic,
          difficulty: currentDifficulty,
          limit: questionCount
        });

        if (bankError) {
          console.warn('Erro ao buscar questões do banco:', bankError);
          toast({
            title: "Aviso",
            description: "Erro ao buscar questões do banco. Gerando novas questões...",
            variant: "destructive"
          });
          // Fallback para gerar se houver erro no banco
          const generatedQuestions = await aiService.generateQuestions(
            topic,
            Math.min(questionCount, 5),
            currentDifficulty
          );
          questionsToUse = generatedQuestions;
        } else {
          questionsToUse = bankQuestions?.questions || [];
          debugLog.log(`✅ ${questionsToUse.length} questões encontradas no banco para o tópico "${topic}".`);
          
          if (questionsToUse.length === 0) {
            debugLog.log('⚠️ Nenhuma questão encontrada no banco. Gerando novas questões...');
            toast({
              title: "Aviso",
              description: "Nenhuma questão encontrada no banco para este tópico. Gerando novas questões...",
              variant: "destructive"
            });
            const generatedQuestions = await aiService.generateQuestions(
              topic,
              Math.min(questionCount, 5),
              currentDifficulty
            );
            questionsToUse = generatedQuestions;
          }
        }
      } else {
        debugLog.log('🤖 Gerando novas questões via IA...');
        
        // Gerar questões suficientes para o quiz ou pelo menos 5
        const questionsToGenerate = Math.min(questionCount, 5);
        const generatedQuestions = await aiService.generateQuestions(
          topic,
          questionsToGenerate,
          currentDifficulty
        );
        
        // Salvar questões no banco de dados imediatamente
        const questionsToSave = generatedQuestions.map(q => ({
          topic: topic,
          question: q.question,
          options: q.options,
          correct_answer: q.correctAnswer,
          difficulty: q.difficulty,
          explanation: q.explanation || ''
        }));
        
        const { data: savedQuestions, error: saveError } = await SupabaseService.saveQuestionsToDatabase(questionsToSave);
        
        if (saveError) {
          console.warn('Erro ao salvar questões no banco:', saveError);
          // Continuar mesmo se não conseguir salvar
        } else {
          debugLog.log('Questões salvas no banco de dados:', savedQuestions?.length);
        }
        
        questionsToUse = generatedQuestions;
      }
      
      // Atribuir IDs sequenciais
      const questionsWithIds = questionsToUse.map((q, index) => ({
        ...q,
        id: nextQuestionId + index
      }));
      
      setQuestions(questionsWithIds);
      setNextQuestionId(nextQuestionId + questionsToUse.length);
      setQuestionStartTime(Date.now());
      
      const sourceText = questionSource === 'bank' ? 'do banco de dados' : 'geradas via IA';
      toast({
        title: "Questões carregadas com sucesso!",
        description: `${questionsToUse.length} questões sobre ${topic} foram ${sourceText}.`
      });
      
    } catch (error: any) {
      const errorMessage = error.message || "Erro desconhecido ao gerar questões";
      setError(errorMessage);
      
      toast({
        title: "Erro ao gerar questões",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const generateNextQuestion = async (difficulty: 'easy' | 'medium' | 'hard') => {
    const maxAttempts = 3; // Máximo de tentativas para gerar questão única
    let attempts = 0;

    while (attempts < maxAttempts) {
      try {
        attempts++;

        // Criar contexto com questões já usadas
        const usedQuestions = questions.map(q => q.question);
        const contextPrompt = usedQuestions.length > 0
          ? `\n\nIMPORTANTE: NÃO repita nenhuma dessas questões já utilizadas:\n${usedQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}\n\nCrie uma questão COMPLETAMENTE DIFERENTE das listadas acima.`
          : '';

        debugLog.log(`🔍 Tentativa ${attempts}: Gerando questão para "${topic}"`);
        debugLog.log(`📋 ${usedQuestions.length} questões já utilizadas`);

        const newQuestion = await aiService.generateAdaptiveQuestion(
          topic + contextPrompt,
          difficulty,
          answers.map(a => ({ correct: a.correct, difficulty: a.difficulty }))
        );

        debugLog.log(`✨ Nova questão gerada: "${newQuestion.question.substring(0, 50)}..."`);
        debugLog.log(`🔍 ID gerado: ${newQuestion.id || 'sem ID'}`);
        debugLog.log(`🔍 correctAnswer: ${newQuestion.correctAnswer}`);

        // Verificar se a questão já foi usada (comparação de similaridade básica)
        const questionExists = questions.some(existingQ => {
          const similarity = calculateSimilarity(existingQ.question.toLowerCase(), newQuestion.question.toLowerCase());
          debugLog.log(`🔍 Comparando: "${existingQ.question.substring(0, 30)}..." vs "${newQuestion.question.substring(0, 30)}..." = ${(similarity * 100).toFixed(1)}%`);
          return similarity > 0.7; // 70% de similaridade considera como duplicada
        });

        debugLog.log(`❓ Questão já existe? ${questionExists}`);

        if (!questionExists) {
          // Questão é única, prosseguir
          // Salvar questão no banco de dados
          const { SupabaseService } = await import('@/services/supabase');
          const questionToSave = {
            topic: topic,
            question: newQuestion.question,
            options: newQuestion.options,
            correct_answer: newQuestion.correctAnswer,
            difficulty: newQuestion.difficulty,
            explanation: newQuestion.explanation || ''
          };

          const { error: saveError } = await SupabaseService.saveQuestionToDatabase(questionToSave);

          if (saveError) {
            console.warn('Erro ao salvar questão no banco:', saveError);
          } else {
            debugLog.log('Questão única salva no banco de dados');
          }

          // Atribuir ID sequencial
          const questionWithId = {
            ...newQuestion,
            id: nextQuestionId
          };

          setQuestions(prev => [...prev, questionWithId]);
          setNextQuestionId(prev => prev + 1);
          return; // Questão gerada com sucesso
        } else {
          debugLog.log(`Tentativa ${attempts}: Questão similar detectada, tentando novamente...`);
        }
      } catch (error: any) {
        console.error(`Erro na tentativa ${attempts}:`, error);
        if (attempts === maxAttempts) {
          throw error; // Re-throw error na última tentativa
        }
      }
    }

    // Se não conseguiu gerar questão única após todas as tentativas
    console.warn('Não foi possível gerar questão única após tentativas. Usando questão de backup.');

    toast({
      title: "Aviso",
      description: "Gerando questão de backup devido à dificuldade de criar conteúdo único",
      variant: "default"
    });

    // Questão de backup com timestamp para garantir unicidade
    const timestamp = Date.now();
    const backupQuestion: Question = {
      id: nextQuestionId,
      question: `Questão sobre ${topic} - Questão ${timestamp} (nível ${difficulty === 'easy' ? 'fácil' : difficulty === 'medium' ? 'médio' : 'difícil'})`,
      options: [
        `Esta questão foi gerada como backup para ${topic}`,
        "Opção de fallback B",
        "Opção de fallback C",
        "Opção de fallback D"
      ],
      correctAnswer: 0,
      difficulty,
      explanation: `Esta é uma questão de backup gerada automaticamente para ${topic}. Em caso de problemas na geração de IA, questões de backup são utilizadas para manter a continuidade do quiz.`
    };

    setQuestions(prev => [...prev, backupQuestion]);
    setNextQuestionId(prev => prev + 1);
  };

  const adaptDifficulty = (): 'easy' | 'medium' | 'hard' => {
    if (answers.length < 2) return currentDifficulty;
    
    const recentAnswers = answers.slice(-2);
    const correctCount = recentAnswers.filter(a => a.correct).length;
    
    if (correctCount >= 2) {
      // Aumentar dificuldade
      if (currentDifficulty === 'easy') return 'medium';
      if (currentDifficulty === 'medium') return 'hard';
      return 'hard';
    } else if (correctCount === 0) {
      // Diminuir dificuldade
      if (currentDifficulty === 'hard') return 'medium';
      if (currentDifficulty === 'medium') return 'easy';
      return 'easy';
    }
    
    return currentDifficulty;
  };

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNextQuestion = async () => {
    if (selectedAnswer === null) return;

    const timeSpent = Date.now() - questionStartTime;
    const correct = selectedAnswer === questions[currentQuestion].correctAnswer;
    
    // Debug: verificar valores
    debugLog.log('🔍 Debug da resposta:', {
      selectedAnswer,
      correctAnswer: questions[currentQuestion].correctAnswer,
      correct,
      questionId: questions[currentQuestion].id,
      question: questions[currentQuestion].question.substring(0, 50) + '...'
    });
    
    const newAnswer = {
      questionId: questions[currentQuestion].id,
      selectedAnswer,
      correct,
      difficulty: questions[currentQuestion].difficulty,
      timeSpent
    };

    setAnswers(prev => {
      const updatedAnswers = [...prev, newAnswer];
      
      // Se é a última questão, permitir continuar para finalizar
      if (currentQuestion >= questionCount - 1) {
        setCanContinue(true);
      } else {
        setCanContinue(true);
      }
      
      return updatedAnswers;
    });
    setShowResult(true);
  };

  const handleContinue = async () => {
    if (currentQuestion >= questionCount - 1) {
      // Última questão - finalizar quiz
      completeQuizWithAnswers(answers);
    } else {
      // Próxima questão
      if (currentQuestion >= questions.length - 1) {
        const nextDifficulty = adaptDifficulty();
        setCurrentDifficulty(nextDifficulty);
        await generateNextQuestion(nextDifficulty);
      }
      
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setCanContinue(false);
      setQuestionStartTime(Date.now());
    }
  };

  const completeQuizWithAnswers = async (finalAnswers: typeof answers) => {
    const correctAnswers = finalAnswers.filter(a => a.correct).length;
    const averageDifficulty = finalAnswers.reduce((acc, a) => {
      const difficultyScore = a.difficulty === 'easy' ? 1 : a.difficulty === 'medium' ? 2 : 3;
      return acc + difficultyScore;
    }, 0) / finalAnswers.length;

    // Calcular proficiência baseada em acertos e dificuldade
    const baseScore = (correctAnswers / questionCount) * 100;
    const difficultyBonus = (averageDifficulty - 1) * 10;
    const finalScore = Math.min(100, baseScore + difficultyBonus);

    let proficiencyLevel = "Iniciante";
    if (finalScore >= 80) proficiencyLevel = "Avançado";
    else if (finalScore >= 60) proficiencyLevel = "Intermediário";

    const sessionData = {
      student_id: studentId,
      student_name: studentName,
      topic,
      start_time: sessionStartTime,
      end_time: new Date().toISOString(),
      total_questions: questionCount,
      correct_answers: correctAnswers,
      score: finalScore,
      proficiency_level: proficiencyLevel,
      questions: finalAnswers.map(a => {
        const question = questions.find(q => q.id === a.questionId);
        return {
          question_id: `q_${a.questionId}`,
          question: question?.question || "",
          options: question?.options || [],
          explanation: question?.explanation || "",
          selected_answer: a.selectedAnswer,
          correct_answer: question?.correctAnswer || 0,
          correct: a.correct,
          difficulty: a.difficulty,
          time_spent: a.timeSpent
        };
      })
    };

    try {
      // Salvar no Supabase
      if (isPreConfigured && quizId && classId) {
        // Salvar como sessão de quiz de turma
        const classSessionData = {
          class_id: classId,
          quiz_id: quizId,
          student_id: studentId,
          student_name: studentName,
          topic,
          start_time: sessionStartTime,
          end_time: new Date().toISOString(),
          total_questions: questionCount,
          correct_answers: correctAnswers,
          score: finalScore,
          proficiency_level: proficiencyLevel,
          questions: finalAnswers.map(a => {
            const question = questions.find(q => q.id === a.questionId);
            return {
              id: a.questionId,
              question: question?.question || "",
              options: question?.options || [],
              explanation: question?.explanation || "",
              correct_answer: question?.correctAnswer || 0,
              user_answer: a.selectedAnswer,
              is_correct: a.correct,
              difficulty: a.difficulty,
              time_spent: a.timeSpent
            };
          })
        };
        debugLog.log('💾 Salvando sessão de turma:', classSessionData);
        await SupabaseService.saveClassQuizSession(classSessionData);
      } else {
        // Salvar como sessão normal
        debugLog.log('💾 Salvando sessão normal:', sessionData);
        await SupabaseService.saveQuizSession(sessionData);
      }
      
      // Salvar questões no banco
      await SupabaseService.saveQuestions(
        questions.map(q => ({
          topic,
          question: q.question,
          options: q.options,
          correct_answer: q.correctAnswer,
          difficulty: q.difficulty,
          explanation: q.explanation || ""
        }))
      );

      toast({
        title: "Quiz salvo com sucesso!",
        description: "Seus dados foram salvos para análise."
      });
    } catch (error) {
      console.error('❌ Erro ao salvar quiz:', error);
      console.error('❌ Detalhes do erro:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      toast({
        title: "Erro ao salvar",
        description: `Os dados não puderam ser salvos: ${error.message}`,
        variant: "destructive"
      });
    }

    // Debug: verificar se todas as questões foram encontradas
    debugLog.log('Total answers:', finalAnswers.length);
    debugLog.log('Total questions:', questions.length);
    debugLog.log('Answers:', finalAnswers.map(a => ({ questionId: a.questionId, correct: a.correct })));
    debugLog.log('Questions:', questions.map(q => ({ id: q.id, question: q.question.substring(0, 50) + '...' })));

    const detailedResults = finalAnswers.map(a => {
      const question = questions.find(q => q.id === a.questionId);
      if (!question) {
        console.warn(`Questão não encontrada para ID: ${a.questionId}`);
      }
      return {
        question: question?.question || `Questão ${a.questionId} (não encontrada)`,
        correct: a.correct,
        difficulty: a.difficulty,
        timeSpent: a.timeSpent
      };
    });

    const results: QuizResults = {
      score: finalScore,
      totalQuestions: questionCount,
      proficiencyLevel,
      correctAnswers,
      averageDifficulty,
      detailedResults
    };

    onComplete(results);
  };


  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-easy text-easy-foreground';
      case 'medium': return 'bg-medium text-medium-foreground';
      case 'hard': return 'bg-hard text-hard-foreground';
      default: return 'bg-medium text-medium-foreground';
    }
  };

  const getDifficultyTrend = () => {
    if (answers.length < 2) return null;
    const recentCorrect = answers.slice(-2).filter(a => a.correct).length;
    if (recentCorrect >= 2) return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (recentCorrect === 0) return <TrendingDown className="h-4 w-4 text-red-500" />;
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-secondary flex items-center justify-center p-4">
        <Card className="p-8 text-center shadow-elegant max-w-md w-full">
          <Brain className="h-12 w-12 mx-auto mb-4 text-primary animate-pulse" />
          <h2 className="text-xl font-semibold mb-2">Gerando questões com IA...</h2>
          <p className="text-muted-foreground mb-4">
            Criando um quiz personalizado sobre "{topic}"
          </p>
          <div className="flex items-center justify-center text-sm text-muted-foreground">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent mr-2"></div>
            Isso pode levar alguns segundos...
          </div>
        </Card>
      </div>
    );
  }

  if (error || questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-secondary flex items-center justify-center p-4">
        <Card className="p-8 text-center shadow-elegant max-w-md w-full">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-destructive" />
          <h2 className="text-xl font-semibold mb-2">Erro ao gerar questões</h2>
          <p className="text-muted-foreground mb-4">
            {error || "Não foi possível carregar as questões"}
          </p>
          <Button 
            onClick={() => window.location.reload()} 
            variant="outline"
            className="w-full"
          >
            Tentar Novamente
          </Button>
        </Card>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questionCount) * 100;

  return (
    <div className="min-h-screen bg-gradient-secondary p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <Card className="p-4 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <Brain className="h-6 w-6 text-primary flex-shrink-0" />
              <h1 className="text-lg sm:text-xl font-semibold break-words min-w-0 overflow-wrap-anywhere">{topic}</h1>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge className={getDifficultyColor(question.difficulty)}>
                {question.difficulty === 'easy' ? 'Fácil' : 
                 question.difficulty === 'medium' ? 'Médio' : 'Difícil'}
              </Badge>
              {getDifficultyTrend()}
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Questão {currentQuestion + 1} de {questionCount}</span>
              <span>{Math.round(progress)}% completo</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </Card>

        {/* Question Card */}
        <Card className="p-6 shadow-elegant">
          <div className="space-y-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary/10 rounded-lg flex-shrink-0">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-lg sm:text-xl font-medium quiz-option-text flex-1 text-gray-900">
                {question.question}
              </h2>
            </div>

            <div className="space-y-3">
              {question.options.map((option, index) => {
                let buttonClass = "w-full p-4 text-left border-2 transition-all duration-300 hover:scale-[1.02]";
                
                if (showResult) {
                  if (index === question.correctAnswer) {
                    buttonClass += " bg-green-500 border-green-600 text-white";
                  } else if (index === selectedAnswer && index !== question.correctAnswer) {
                    buttonClass += " bg-red-500 border-red-600 text-white";
                  } else {
                    buttonClass += " border-gray-300 bg-gray-50 text-gray-700 opacity-60";
                  }
                } else {
                  if (selectedAnswer === index) {
                    buttonClass += " border-blue-500 bg-blue-50 text-gray-900";
                  } else {
                    buttonClass += " border-gray-300 bg-white text-gray-900 hover:border-blue-500 hover:bg-blue-50 hover:text-gray-900";
                  }
                }

                return (
                  <Button
                    key={index}
                    variant="outline"
                    className={`${buttonClass} h-auto min-h-[60px]`}
                    onClick={() => !showResult && handleAnswerSelect(index)}
                    disabled={showResult}
                  >
                    <div className="flex items-start justify-between w-full gap-3 min-h-[44px]">
                      <span className="text-left quiz-option-text flex-1">{option}</span>
                      <div className="flex-shrink-0">
                        {showResult && index === question.correctAnswer && (
                          <CheckCircle2 className="h-5 w-5" />
                        )}
                        {showResult && index === selectedAnswer && index !== question.correctAnswer && (
                          <XCircle className="h-5 w-5" />
                        )}
                      </div>
                    </div>
                  </Button>
                );
              })}
            </div>

            {showResult && (
              <div className="space-y-4">
                <div className="p-4 bg-gray-100 rounded-lg">
                  <h3 className="font-medium mb-2 text-gray-900">Explicação:</h3>
                  <p className="text-sm text-gray-700 break-words hyphens-auto leading-relaxed">
                    {question.explanation}
                  </p>
                </div>
                
                {canContinue && (
                  <Button
                    onClick={handleContinue}
                    className="w-full bg-blue-600 hover:bg-blue-700 border-0 text-white shadow-lg hover:scale-105 transition-all duration-300"
                    size="lg"
                  >
                    {currentQuestion >= questionCount - 1 ? 'Finalizar Quiz' : 'Continuar'}
                  </Button>
                )}
              </div>
            )}

            {!showResult && (
              <Button
                onClick={handleNextQuestion}
                disabled={selectedAnswer === null}
                className="w-full bg-blue-600 hover:bg-blue-700 border-0 text-white shadow-lg hover:scale-105 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
                size="lg"
              >
                {currentQuestion === questionCount - 1 ? "Finalizar Quiz" : "Responder"}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};