import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { QuizTimer, MiniTimer } from "@/components/ui/quiz-timer";
import { QuizProgressRing } from "@/components/ui/progress-ring";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  X,
  Flag,
  BookOpen,
  Clock,
  User,
  Home
} from "lucide-react";

interface QuizLayoutProps {
  children: React.ReactNode;

  // Quiz Info
  quizTitle?: string;
  studentName?: string;
  currentQuestion: number;
  totalQuestions: number;
  difficulty?: 'easy' | 'medium' | 'hard';

  // Timer
  timeRemaining?: number;
  totalTime?: number;
  showTimer?: boolean;

  // Navigation
  onPrevious?: () => void;
  onNext?: () => void;
  onFinish?: () => void;
  onExit?: () => void;

  // States
  canGoNext?: boolean;
  canGoPrevious?: boolean;
  isFirstQuestion?: boolean;
  isLastQuestion?: boolean;

  // Layout options
  headerContent?: React.ReactNode;
  footerContent?: React.ReactNode;
  sidebarContent?: React.ReactNode;
  showProgress?: boolean;
  showQuestionCounter?: boolean;
  showDifficulty?: boolean;
  compact?: boolean;

  className?: string;
}

export const QuizLayout = React.memo(({
  children,
  quizTitle,
  studentName,
  currentQuestion,
  totalQuestions,
  difficulty,
  timeRemaining,
  totalTime,
  showTimer = true,
  onPrevious,
  onNext,
  onFinish,
  onExit,
  canGoNext = true,
  canGoPrevious = true,
  isFirstQuestion = false,
  isLastQuestion = false,
  headerContent,
  footerContent,
  sidebarContent,
  showProgress = true,
  showQuestionCounter = true,
  showDifficulty = true,
  compact = false,
  className,
  ...props
}: QuizLayoutProps) => {
  const progress = (currentQuestion / totalQuestions) * 100;

  // Header Component
  const Header = () => (
    <Card className="p-4 mb-6 shadow-md">
      <div className="flex items-center justify-between">
        {/* Left side - Quiz info */}
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onExit}
            className="text-gray-600 hover:text-gray-900"
          >
            <X className="h-4 w-4 mr-2" />
            Sair
          </Button>

          {quizTitle && (
            <div className="hidden md:flex items-center space-x-2">
              <BookOpen className="h-4 w-4 text-gray-600" />
              <span className="font-medium text-gray-900">{quizTitle}</span>
            </div>
          )}

          {difficulty && showDifficulty && (
            <DifficultyBadge level={difficulty} size="sm" />
          )}
        </div>

        {/* Center - Progress or custom content */}
        <div className="flex-1 flex items-center justify-center space-x-4">
          {headerContent || (
            <>
              {showQuestionCounter && (
                <div className="flex items-center space-x-2">
                  <QuizProgressRing
                    currentQuestion={currentQuestion}
                    totalQuestions={totalQuestions}
                    size="sm"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Questão {currentQuestion} de {totalQuestions}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right side - Timer and student info */}
        <div className="flex items-center space-x-4">
          {studentName && (
            <div className="hidden md:flex items-center space-x-2 text-sm text-gray-600">
              <User className="h-4 w-4" />
              <span>{studentName}</span>
            </div>
          )}

          {showTimer && timeRemaining !== undefined && totalTime !== undefined && (
            <QuizTimer
              timeRemaining={timeRemaining}
              totalTime={totalTime}
              compact={true}
              isRunning={true}
            />
          )}
        </div>
      </div>

      {/* Progress bar */}
      {showProgress && (
        <div className="mt-4">
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>Progresso: {Math.round(progress)}%</span>
            <span>{currentQuestion}/{totalQuestions} questões</span>
          </div>
        </div>
      )}
    </Card>
  );

  // Footer Component
  const Footer = () => (
    <Card className="p-4 mt-6 shadow-md">
      {footerContent || (
        <div className="flex items-center justify-between">
          {/* Previous button */}
          <Button
            variant="outline"
            onClick={onPrevious}
            disabled={!canGoPrevious || isFirstQuestion}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Anterior</span>
          </Button>

          {/* Question counter (mobile) */}
          <div className="md:hidden text-sm text-gray-600">
            {currentQuestion} / {totalQuestions}
          </div>

          {/* Next/Finish button */}
          {isLastQuestion ? (
            <Button
              onClick={onFinish}
              disabled={!canGoNext}
              className="flex items-center space-x-2 bg-green-600 hover:bg-green-700"
            >
              <Flag className="h-4 w-4" />
              <span>Finalizar Quiz</span>
            </Button>
          ) : (
            <Button
              onClick={onNext}
              disabled={!canGoNext}
              className="flex items-center space-x-2"
            >
              <span>Próxima</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      )}
    </Card>
  );

  // Mobile Header (compact)
  const MobileHeader = () => (
    <div className="flex items-center justify-between p-4 bg-white border-b border-gray-200 sticky top-0 z-10">
      <Button
        variant="ghost"
        size="sm"
        onClick={onExit}
        className="text-gray-600"
      >
        <X className="h-4 w-4" />
      </Button>

      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium">
          {currentQuestion}/{totalQuestions}
        </span>
        {difficulty && (
          <DifficultyBadge level={difficulty} size="sm" showLabel={false} />
        )}
      </div>

      {showTimer && timeRemaining !== undefined && totalTime !== undefined && (
        <MiniTimer
          timeRemaining={timeRemaining}
          totalTime={totalTime}
        />
      )}
    </div>
  );

  // Main layout
  if (compact) {
    return (
      <div className={cn("min-h-screen bg-gray-50", className)} {...props}>
        <MobileHeader />

        <div className="p-4">
          {showProgress && (
            <Progress value={progress} className="h-1 mb-4" />
          )}

          <main className="space-y-4">
            {children}
          </main>

          <Footer />
        </div>
      </div>
    );
  }

  return (
    <div className={cn("min-h-screen bg-gradient-to-br from-slate-50 to-slate-100", className)} {...props}>
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <Header />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          {sidebarContent && (
            <div className="lg:col-span-3">
              <Card className="p-4 sticky top-6">
                {sidebarContent}
              </Card>
            </div>
          )}

          {/* Main content */}
          <main className={cn(
            sidebarContent ? "lg:col-span-9" : "lg:col-span-12"
          )}>
            <Card className="p-8 shadow-lg min-h-[400px]">
              {children}
            </Card>
          </main>
        </div>

        <Footer />
      </div>
    </div>
  );
});

QuizLayout.displayName = "QuizLayout";

// Specialized layouts for different quiz states
export const QuizStartLayout = React.memo(({
  children,
  onStart,
  onExit,
  className
}: {
  children: React.ReactNode;
  onStart?: () => void;
  onExit?: () => void;
  className?: string;
}) => (
  <div className={cn(
    "min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center",
    className
  )}>
    <Card className="p-8 max-w-md w-full mx-4 text-center shadow-xl">
      {children}

      <div className="flex space-x-3 mt-6">
        {onExit && (
          <Button
            variant="outline"
            onClick={onExit}
            className="flex-1"
          >
            <Home className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        )}
        {onStart && (
          <Button
            onClick={onStart}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
          >
            Iniciar Quiz
          </Button>
        )}
      </div>
    </Card>
  </div>
));

QuizStartLayout.displayName = "QuizStartLayout";

export const QuizResultsLayout = React.memo(({
  children,
  onRestart,
  onExit,
  className
}: {
  children: React.ReactNode;
  onRestart?: () => void;
  onExit?: () => void;
  className?: string;
}) => (
  <div className={cn(
    "min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center",
    className
  )}>
    <Card className="p-8 max-w-2xl w-full mx-4 shadow-xl">
      {children}

      <div className="flex justify-center space-x-3 mt-8">
        {onExit && (
          <Button
            variant="outline"
            onClick={onExit}
          >
            <Home className="h-4 w-4 mr-2" />
            Dashboard
          </Button>
        )}
        {onRestart && (
          <Button
            onClick={onRestart}
            className="bg-green-600 hover:bg-green-700"
          >
            Tentar Novamente
          </Button>
        )}
      </div>
    </Card>
  </div>
));

QuizResultsLayout.displayName = "QuizResultsLayout";