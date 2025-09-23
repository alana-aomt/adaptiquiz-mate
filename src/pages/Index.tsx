import { useState } from "react";
import { QuizSetup } from "@/components/QuizSetup";
import { Quiz } from "@/components/Quiz";
import { QuizResults } from "@/components/QuizResults";
import { type AIProvider } from "@/services/aiService";

type AppState = 'setup' | 'quiz' | 'results';

interface QuizConfig {
  topic: string;
  questionCount: number;
  difficulty: string;
  studentName: string;
  studentId: string;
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

const Index = () => {
  const [currentState, setCurrentState] = useState<AppState>('setup');
  const [quizConfig, setQuizConfig] = useState<QuizConfig | null>(null);
  const [quizResults, setQuizResults] = useState<QuizResults | null>(null);

  const handleStartQuiz = (config: QuizConfig) => {
    setQuizConfig(config);
    setCurrentState('quiz');
  };

  const handleQuizComplete = (results: QuizResults) => {
    setQuizResults(results);
    setCurrentState('results');
  };

  const handleRestart = () => {
    setCurrentState('setup');
    setQuizConfig(null);
    setQuizResults(null);
  };

  if (currentState === 'setup') {
    return <QuizSetup onStartQuiz={handleStartQuiz} />;
  }

  if (currentState === 'quiz' && quizConfig) {
    return (
      <Quiz
        topic={quizConfig.topic}
        questionCount={quizConfig.questionCount}
        initialDifficulty={quizConfig.difficulty}
        studentName={quizConfig.studentName}
        studentId={quizConfig.studentId}
        onComplete={handleQuizComplete}
        aiProvider={quizConfig.aiProvider}
        questionSource={quizConfig.questionSource}
      />
    );
  }

  if (currentState === 'results' && quizResults && quizConfig) {
    return (
      <QuizResults
        results={quizResults}
        topic={quizConfig.topic}
        onRestart={handleRestart}
      />
    );
  }

  return null;
};

export default Index;