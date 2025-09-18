import React, { useState, useEffect, useCallback } from "react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Clock,
  Play,
  Pause,
  Square,
  AlertTriangle,
  CheckCircle
} from "lucide-react";

export interface QuizTimerProps {
  timeRemaining: number; // in seconds
  totalTime: number; // in seconds
  isRunning?: boolean;
  isPaused?: boolean;
  isCompleted?: boolean;
  showProgress?: boolean;
  showControls?: boolean;
  urgentThreshold?: number; // seconds when timer becomes urgent
  warningThreshold?: number; // seconds when timer shows warning
  onTimeUp?: () => void;
  onTick?: (timeRemaining: number) => void;
  onPlay?: () => void;
  onPause?: () => void;
  onStop?: () => void;
  className?: string;
  compact?: boolean;
  format?: 'mm:ss' | 'hh:mm:ss' | 'readable';
}

const formatTime = (seconds: number, format: 'mm:ss' | 'hh:mm:ss' | 'readable' = 'mm:ss'): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  switch (format) {
    case 'hh:mm:ss':
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

    case 'readable':
      if (hours > 0) {
        return `${hours}h ${minutes}m ${secs}s`;
      } else if (minutes > 0) {
        return `${minutes}m ${secs}s`;
      } else {
        return `${secs}s`;
      }

    case 'mm:ss':
    default:
      const totalMinutes = Math.floor(seconds / 60);
      return `${totalMinutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
};

export const QuizTimer = React.memo(({
  timeRemaining,
  totalTime,
  isRunning = false,
  isPaused = false,
  isCompleted = false,
  showProgress = true,
  showControls = false,
  urgentThreshold = 60,
  warningThreshold = 300,
  onTimeUp,
  onTick,
  onPlay,
  onPause,
  onStop,
  className,
  compact = false,
  format = 'mm:ss',
  ...props
}: QuizTimerProps) => {
  const [internalTime, setInternalTime] = useState(timeRemaining);

  // Update internal time when prop changes
  useEffect(() => {
    setInternalTime(timeRemaining);
  }, [timeRemaining]);

  // Timer effect
  useEffect(() => {
    if (!isRunning || isPaused || isCompleted || internalTime <= 0) return;

    const interval = setInterval(() => {
      setInternalTime(prev => {
        const newTime = Math.max(0, prev - 1);

        // Call onTick callback
        onTick?.(newTime);

        // Check if time is up
        if (newTime === 0) {
          onTimeUp?.();
        }

        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, isPaused, isCompleted, onTick, onTimeUp, internalTime]);

  // Determine timer state and styling
  const progress = totalTime > 0 ? ((totalTime - internalTime) / totalTime) * 100 : 0;
  const isUrgent = internalTime <= urgentThreshold && internalTime > 0;
  const isWarning = internalTime <= warningThreshold && internalTime > urgentThreshold;
  const isFinished = internalTime === 0;

  const getTimerColor = () => {
    if (isFinished) return 'text-gray-500';
    if (isUrgent) return 'text-red-600';
    if (isWarning) return 'text-yellow-600';
    return 'text-gray-900';
  };

  const getProgressColor = () => {
    if (isFinished) return 'bg-gray-400';
    if (isUrgent) return 'bg-red-500';
    if (isWarning) return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  const getIcon = () => {
    if (isCompleted || isFinished) return CheckCircle;
    if (isUrgent) return AlertTriangle;
    return Clock;
  };

  const Icon = getIcon();

  if (compact) {
    return (
      <div className={cn("flex items-center space-x-2", className)} {...props}>
        <Icon
          className={cn(
            "h-4 w-4",
            getTimerColor(),
            isUrgent && "animate-pulse"
          )}
        />
        <span className={cn(
          "font-mono text-sm font-medium",
          getTimerColor()
        )}>
          {formatTime(internalTime, format)}
        </span>
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)} {...props}>
      {/* Timer Display */}
      <div className="flex items-center justify-center space-x-3">
        <Icon
          className={cn(
            "h-6 w-6",
            getTimerColor(),
            isUrgent && "animate-pulse"
          )}
        />
        <div className="text-center">
          <div className={cn(
            "font-mono text-2xl font-bold leading-none",
            getTimerColor(),
            isUrgent && "animate-pulse"
          )}>
            {formatTime(internalTime, format)}
          </div>
          {totalTime > 0 && (
            <div className="text-xs text-gray-500 mt-1">
              de {formatTime(totalTime, format)}
            </div>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      {showProgress && totalTime > 0 && (
        <div className="space-y-1">
          <Progress
            value={progress}
            className={cn(
              "h-2 transition-colors duration-300",
              isUrgent && "animate-pulse"
            )}
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>Progresso: {Math.round(progress)}%</span>
            <span>
              {isFinished ? 'Tempo esgotado' :
               isUrgent ? 'Tempo crítico!' :
               isWarning ? 'Atenção ao tempo' :
               'No prazo'}
            </span>
          </div>
        </div>
      )}

      {/* Controls */}
      {showControls && (
        <div className="flex justify-center space-x-2">
          {!isCompleted && !isFinished && (
            <>
              {isRunning && !isPaused ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onPause}
                  className="flex items-center space-x-1"
                >
                  <Pause className="h-4 w-4" />
                  <span>Pausar</span>
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={onPlay}
                  className="flex items-center space-x-1"
                >
                  <Play className="h-4 w-4" />
                  <span>{isPaused ? 'Continuar' : 'Iniciar'}</span>
                </Button>
              )}

              {onStop && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={onStop}
                  className="flex items-center space-x-1"
                >
                  <Square className="h-4 w-4" />
                  <span>Parar</span>
                </Button>
              )}
            </>
          )}
        </div>
      )}

      {/* Status Messages */}
      {(isUrgent || isWarning || isFinished) && (
        <div className={cn(
          "text-center text-sm font-medium p-2 rounded-md",
          isFinished && "bg-gray-100 text-gray-700",
          isUrgent && "bg-red-100 text-red-700 animate-pulse",
          isWarning && "bg-yellow-100 text-yellow-700"
        )}>
          {isFinished && "⏰ Tempo esgotado!"}
          {isUrgent && !isFinished && "🚨 Menos de 1 minuto restante!"}
          {isWarning && !isUrgent && "⚠️ Fique atento ao tempo restante"}
        </div>
      )}
    </div>
  );
});

QuizTimer.displayName = "QuizTimer";

// Countdown timer for quiz preparation
export const CountdownTimer = React.memo(({
  seconds,
  onComplete,
  className
}: {
  seconds: number;
  onComplete?: () => void;
  className?: string;
}) => {
  const [countdown, setCountdown] = useState(seconds);

  useEffect(() => {
    if (countdown <= 0) {
      onComplete?.();
      return;
    }

    const timer = setTimeout(() => {
      setCountdown(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, onComplete]);

  return (
    <div className={cn(
      "flex items-center justify-center",
      "text-6xl font-bold text-blue-600",
      "animate-pulse",
      className
    )}>
      {countdown > 0 ? countdown : "GO!"}
    </div>
  );
});

CountdownTimer.displayName = "CountdownTimer";

// Mini timer for dashboard/card displays
export const MiniTimer = React.memo(({
  timeRemaining,
  totalTime,
  className
}: {
  timeRemaining: number;
  totalTime: number;
  className?: string;
}) => {
  const progress = totalTime > 0 ? ((totalTime - timeRemaining) / totalTime) * 100 : 0;
  const isUrgent = timeRemaining <= 60;

  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Clock className={cn(
        "h-3 w-3",
        isUrgent ? "text-red-500" : "text-gray-500"
      )} />
      <span className={cn(
        "text-xs font-mono",
        isUrgent ? "text-red-600 font-bold" : "text-gray-600"
      )}>
        {formatTime(timeRemaining)}
      </span>
      <div className="w-8 h-1 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={cn(
            "h-full transition-all duration-300",
            isUrgent ? "bg-red-500" : "bg-blue-500"
          )}
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    </div>
  );
});

MiniTimer.displayName = "MiniTimer";