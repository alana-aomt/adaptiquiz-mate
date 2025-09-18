import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  PlayCircle,
  CheckCircle,
  Clock,
  BookOpen,
  Users,
  Target,
  Pause
} from "lucide-react";
import { cn } from "@/lib/utils";

export type QuizStatus = 'active' | 'completed' | 'pending' | 'draft' | 'archived';
export type QuizDifficulty = 'easy' | 'medium' | 'hard';

interface QuizCardProps {
  title: string;
  description?: string;
  status: QuizStatus;
  difficulty: QuizDifficulty;
  progress?: number;
  questions: number;
  timeLimit?: number;
  participantsCount?: number;
  completionRate?: number;
  icon?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  onAction?: () => void;
  actionLabel?: string;
  showProgress?: boolean;
  showStats?: boolean;
  disabled?: boolean;
}

const statusConfig = {
  active: {
    color: "bg-quiz-active text-quiz-active-foreground",
    label: "Ativo",
    icon: PlayCircle,
    clickable: true,
    hoverEffect: true
  },
  completed: {
    color: "bg-quiz-completed text-quiz-completed-foreground",
    label: "Concluído",
    icon: CheckCircle,
    clickable: true,
    hoverEffect: true
  },
  pending: {
    color: "bg-quiz-pending text-quiz-pending-foreground",
    label: "Pendente",
    icon: Pause,
    clickable: false,
    hoverEffect: false
  },
  draft: {
    color: "bg-gray-400 text-white",
    label: "Rascunho",
    icon: BookOpen,
    clickable: false,
    hoverEffect: false
  },
  archived: {
    color: "bg-gray-300 text-gray-700",
    label: "Arquivado",
    icon: BookOpen,
    clickable: false,
    hoverEffect: false
  }
};

const difficultyConfig = {
  easy: {
    color: "bg-difficulty-easy text-difficulty-easy-foreground",
    label: "Fácil"
  },
  medium: {
    color: "bg-difficulty-medium text-difficulty-medium-foreground",
    label: "Médio"
  },
  hard: {
    color: "bg-difficulty-hard text-difficulty-hard-foreground",
    label: "Difícil"
  }
};

export const QuizCard = React.memo(({
  title,
  description,
  status,
  difficulty,
  progress = 0,
  questions,
  timeLimit,
  participantsCount,
  completionRate,
  icon,
  className,
  onClick,
  onAction,
  actionLabel,
  showProgress = false,
  showStats = false,
  disabled = false,
  ...props
}: QuizCardProps) => {
  const statusInfo = statusConfig[status];
  const difficultyInfo = difficultyConfig[difficulty];
  const StatusIcon = statusInfo.icon;

  const isClickable = statusInfo.clickable && !disabled;
  const shouldShowHover = statusInfo.hoverEffect && !disabled;

  const handleClick = () => {
    if (isClickable && onClick) {
      onClick();
    }
  };

  const handleAction = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onAction) {
      onAction();
    }
  };

  return (
    <Card
      className={cn(
        "p-6 transition-all duration-300 relative overflow-hidden",
        shouldShowHover && "hover:shadow-lg hover:scale-[1.02] cursor-pointer",
        isClickable && "hover:shadow-elegant",
        !isClickable && "opacity-75",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
      onClick={handleClick}
      {...props}
    >
      {/* Status Indicator */}
      <div className="absolute top-0 right-0 w-16 h-16">
        <div className={cn(
          "absolute top-2 right-2 w-3 h-3 rounded-full",
          status === 'active' && "bg-quiz-active animate-pulse",
          status === 'completed' && "bg-quiz-completed",
          status === 'pending' && "bg-quiz-pending",
          status === 'draft' && "bg-gray-400",
          status === 'archived' && "bg-gray-300"
        )} />
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          {icon || (
            <div className={cn(
              "p-2 rounded-lg flex-shrink-0",
              status === 'active' && "bg-quiz-active/10",
              status === 'completed' && "bg-quiz-completed/10",
              status === 'pending' && "bg-quiz-pending/10",
              status === 'draft' && "bg-gray-100",
              status === 'archived' && "bg-gray-100"
            )}>
              <StatusIcon className={cn(
                "h-5 w-5",
                status === 'active' && "text-quiz-active",
                status === 'completed' && "text-quiz-completed",
                status === 'pending' && "text-quiz-pending",
                status === 'draft' && "text-gray-500",
                status === 'archived' && "text-gray-400"
              )} />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg text-gray-900 truncate">
              {title}
            </h3>
            {description && (
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
          <Badge className={difficultyInfo.color}>
            {difficultyInfo.label}
          </Badge>
          <Badge variant="outline" className={statusInfo.color}>
            {statusInfo.label}
          </Badge>
        </div>
      </div>

      {/* Progress Bar */}
      {showProgress && progress > 0 && (
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Progresso</span>
            <span>{progress}%</span>
          </div>
          <Progress
            value={progress}
            className="h-2"
          />
        </div>
      )}

      {/* Quiz Info */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <BookOpen className="h-4 w-4 mr-2 flex-shrink-0" />
          <span>{questions} questões</span>
        </div>

        {timeLimit && (
          <div className="flex items-center text-sm text-gray-600">
            <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
            <span>{timeLimit} min</span>
          </div>
        )}

        {showStats && participantsCount !== undefined && (
          <div className="flex items-center text-sm text-gray-600">
            <Users className="h-4 w-4 mr-2 flex-shrink-0" />
            <span>{participantsCount} participantes</span>
          </div>
        )}

        {showStats && completionRate !== undefined && (
          <div className="flex items-center text-sm text-gray-600">
            <Target className="h-4 w-4 mr-2 flex-shrink-0" />
            <span>{completionRate}% conclusão</span>
          </div>
        )}
      </div>

      {/* Action Button */}
      {(onAction || isClickable) && (
        <div className="pt-2 border-t">
          {onAction && actionLabel ? (
            <Button
              className="w-full"
              onClick={handleAction}
              disabled={disabled}
              variant={status === 'active' ? 'default' : 'outline'}
            >
              {actionLabel}
            </Button>
          ) : isClickable && (
            <Button
              className="w-full"
              onClick={handleClick}
              disabled={disabled}
              variant={status === 'active' ? 'default' : 'outline'}
            >
              <PlayCircle className="h-4 w-4 mr-2" />
              {status === 'completed' ? 'Ver Resultados' : 'Iniciar Quiz'}
            </Button>
          )}
        </div>
      )}
    </Card>
  );
});

QuizCard.displayName = "QuizCard";