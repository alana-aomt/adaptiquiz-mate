import React from 'react';
import { cn } from '@/lib/utils';

interface ProgressRingProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  thickness?: 'thin' | 'medium' | 'thick';
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'secondary' |
           'quiz-active' | 'quiz-completed' | 'quiz-pending' |
           'difficulty-easy' | 'difficulty-medium' | 'difficulty-hard' |
           'analytics' | 'student-progress' | 'gamification';
  showLabel?: boolean;
  label?: string;
  className?: string;
  children?: React.ReactNode;
  animated?: boolean;
}

const sizeClasses = {
  sm: { diameter: 40, text: 'text-xs' },
  md: { diameter: 60, text: 'text-sm' },
  lg: { diameter: 80, text: 'text-base' },
  xl: { diameter: 120, text: 'text-lg' }
};

const thicknessClasses = {
  thin: 2,
  medium: 4,
  thick: 6
};

const colorClasses = {
  primary: {
    ring: 'stroke-primary',
    background: 'stroke-primary/20',
    text: 'text-primary'
  },
  success: {
    ring: 'stroke-green-500',
    background: 'stroke-green-200 dark:stroke-green-800',
    text: 'text-green-600 dark:text-green-400'
  },
  warning: {
    ring: 'stroke-yellow-500',
    background: 'stroke-yellow-200 dark:stroke-yellow-800',
    text: 'text-yellow-600 dark:text-yellow-400'
  },
  danger: {
    ring: 'stroke-red-500',
    background: 'stroke-red-200 dark:stroke-red-800',
    text: 'text-red-600 dark:text-red-400'
  },
  secondary: {
    ring: 'stroke-gray-600',
    background: 'stroke-gray-200 dark:stroke-gray-700',
    text: 'text-gray-600 dark:text-gray-400'
  },
  // AdaptiQuiz specific colors
  'quiz-active': {
    ring: 'stroke-quiz-active',
    background: 'stroke-quiz-active/20',
    text: 'text-quiz-active'
  },
  'quiz-completed': {
    ring: 'stroke-quiz-completed',
    background: 'stroke-quiz-completed/20',
    text: 'text-quiz-completed'
  },
  'quiz-pending': {
    ring: 'stroke-quiz-pending',
    background: 'stroke-quiz-pending/20',
    text: 'text-quiz-pending'
  },
  'difficulty-easy': {
    ring: 'stroke-difficulty-easy',
    background: 'stroke-difficulty-easy/20',
    text: 'text-difficulty-easy'
  },
  'difficulty-medium': {
    ring: 'stroke-difficulty-medium',
    background: 'stroke-difficulty-medium/20',
    text: 'text-difficulty-medium'
  },
  'difficulty-hard': {
    ring: 'stroke-difficulty-hard',
    background: 'stroke-difficulty-hard/20',
    text: 'text-difficulty-hard'
  },
  'analytics': {
    ring: 'stroke-analytics',
    background: 'stroke-analytics/20',
    text: 'text-analytics'
  },
  'student-progress': {
    ring: 'stroke-student-progress',
    background: 'stroke-student-progress/20',
    text: 'text-student-progress'
  },
  'gamification': {
    ring: 'stroke-gamification',
    background: 'stroke-gamification/20',
    text: 'text-gamification'
  }
};

export const ProgressRing = React.memo(({
  value,
  max = 100,
  size = 'md',
  thickness = 'medium',
  color = 'primary',
  showLabel = true,
  label,
  className,
  children,
  animated = true
}: ProgressRingProps) => {
  const { diameter, text } = sizeClasses[size];
  const strokeWidth = thicknessClasses[thickness];
  const colors = colorClasses[color];
  
  const radius = (diameter - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min((value / max) * 100, 100);
  const strokeDasharray = circumference;
  const strokeDashoffset = isNaN(percentage) ? circumference : circumference - (percentage / 100) * circumference;

  const centerX = diameter / 2;
  const centerY = diameter / 2;

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        width={diameter}
        height={diameter}
        className="transform -rotate-90"
        style={{ filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))' }}
      >
        {/* Background circle */}
        <circle
          cx={centerX}
          cy={centerY}
          r={radius}
          strokeWidth={strokeWidth}
          fill="transparent"
          className={colors.background}
        />
        
        {/* Progress circle */}
        <circle
          cx={centerX}
          cy={centerY}
          r={radius}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className={cn(
            colors.ring,
            animated && "transition-all duration-1000 ease-out"
          )}
          style={{
            transformOrigin: `${centerX}px ${centerY}px`
          }}
        />
      </svg>
      
      {/* Content overlay */}
      <div className={cn(
        "absolute inset-0 flex flex-col items-center justify-center",
        text
      )}>
        {children || (
          <>
            {showLabel && (
              <div className={cn("font-semibold leading-none", colors.text)}>
                {label || `${Math.round(percentage)}%`}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
});

ProgressRing.displayName = "ProgressRing";

// Multi-segment Progress Ring for showing multiple values
interface MultiProgressRingProps {
  segments: Array<{
    value: number;
    color: 'primary' | 'success' | 'warning' | 'danger' | 'secondary';
    label?: string;
  }>;
  max?: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  thickness?: 'thin' | 'medium' | 'thick';
  showLabels?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const MultiProgressRing = React.memo(({
  segments,
  max = 100,
  size = 'md',
  thickness = 'medium',
  showLabels = false,
  className,
  children
}: MultiProgressRingProps) => {
  const { diameter, text } = sizeClasses[size];
  const strokeWidth = thicknessClasses[thickness];
  const radius = (diameter - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  
  const centerX = diameter / 2;
  const centerY = diameter / 2;
  
  let cumulativeValue = 0;
  
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const totalPercentage = Math.min((total / max) * 100, 100);

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        width={diameter}
        height={diameter}
        className="transform -rotate-90"
        style={{ filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))' }}
      >
        {/* Background circle */}
        <circle
          cx={centerX}
          cy={centerY}
          r={radius}
          strokeWidth={strokeWidth}
          fill="transparent"
          className="stroke-gray-200 dark:stroke-gray-700"
        />
        
        {/* Segment circles */}
        {segments.map((segment, index) => {
          const segmentPercentage = (segment.value / max) * 100;
          const cumulativePercentage = (cumulativeValue / max) * 100;
          
          const strokeDasharray = circumference;
          const strokeDashoffset = isNaN(segmentPercentage) ? circumference : circumference - (segmentPercentage / 100) * circumference;
          const rotationOffset = (cumulativePercentage / 100) * 360;
          
          cumulativeValue += segment.value;
          
          const colors = colorClasses[segment.color];
          
          return (
            <circle
              key={index}
              cx={centerX}
              cy={centerY}
              r={radius}
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className={cn(colors.ring, "transition-all duration-1000 ease-out")}
              style={{
                transformOrigin: `${centerX}px ${centerY}px`,
                transform: `rotate(${rotationOffset}deg)`
              }}
            />
          );
        })}
      </svg>
      
      {/* Content overlay */}
      <div className={cn(
        "absolute inset-0 flex flex-col items-center justify-center",
        text
      )}>
        {children || (
          <div className="text-center">
            <div className="font-semibold leading-none text-foreground">
              {Math.round(totalPercentage)}%
            </div>
            {showLabels && segments.length <= 2 && (
              <div className="text-xs text-muted-foreground mt-1">
                {segments.map(s => s.label).filter(Boolean).join(' / ')}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

MultiProgressRing.displayName = "MultiProgressRing";

// Progress Ring with Gradient
interface GradientProgressRingProps extends Omit<ProgressRingProps, 'color'> {
  gradientFrom: string;
  gradientTo: string;
  gradientId?: string;
}

export const GradientProgressRing = React.memo(({
  value,
  max = 100,
  size = 'md',
  thickness = 'medium',
  gradientFrom,
  gradientTo,
  gradientId = 'progress-gradient',
  showLabel = true,
  label,
  className,
  children,
  animated = true
}: GradientProgressRingProps) => {
  const { diameter, text } = sizeClasses[size];
  const strokeWidth = thicknessClasses[thickness];
  const radius = (diameter - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min((value / max) * 100, 100);
  const strokeDasharray = circumference;
  const strokeDashoffset = isNaN(percentage) ? circumference : circumference - (percentage / 100) * circumference;

  const centerX = diameter / 2;
  const centerY = diameter / 2;

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        width={diameter}
        height={diameter}
        className="transform -rotate-90"
        style={{ filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1))' }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={gradientFrom} />
            <stop offset="100%" stopColor={gradientTo} />
          </linearGradient>
        </defs>
        
        {/* Background circle */}
        <circle
          cx={centerX}
          cy={centerY}
          r={radius}
          strokeWidth={strokeWidth}
          fill="transparent"
          className="stroke-gray-200 dark:stroke-gray-700"
        />
        
        {/* Progress circle */}
        <circle
          cx={centerX}
          cy={centerY}
          r={radius}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          stroke={`url(#${gradientId})`}
          className={cn(
            animated && "transition-all duration-1000 ease-out"
          )}
          style={{
            transformOrigin: `${centerX}px ${centerY}px`
          }}
        />
      </svg>
      
      {/* Content overlay */}
      <div className={cn(
        "absolute inset-0 flex flex-col items-center justify-center",
        text
      )}>
        {children || (
          <>
            {showLabel && (
              <div className="font-semibold leading-none text-foreground">
                {label || `${Math.round(percentage)}%`}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
});

GradientProgressRing.displayName = "GradientProgressRing";

// Quiz-specific progress ring variants
export const QuizProgressRing = React.memo(({
  currentQuestion,
  totalQuestions,
  ...props
}: {
  currentQuestion: number;
  totalQuestions: number;
} & Omit<ProgressRingProps, 'value' | 'label'>) => {
  const progress = (currentQuestion / totalQuestions) * 100;

  return (
    <ProgressRing
      value={progress}
      color="quiz-active"
      label={`${currentQuestion}/${totalQuestions}`}
      {...props}
    />
  );
});

QuizProgressRing.displayName = "QuizProgressRing";

export const ScoreProgressRing = React.memo(({
  score,
  maxScore = 100,
  ...props
}: {
  score: number;
  maxScore?: number;
} & Omit<ProgressRingProps, 'value' | 'color'>) => {
  const progress = (score / maxScore) * 100;
  const color = progress >= 80 ? 'difficulty-easy' :
                progress >= 60 ? 'difficulty-medium' : 'difficulty-hard';

  return (
    <ProgressRing
      value={progress}
      color={color}
      {...props}
    />
  );
});

ScoreProgressRing.displayName = "ScoreProgressRing";

export const DifficultyProgressRing = React.memo(({
  difficulty,
  progress,
  ...props
}: {
  difficulty: 'easy' | 'medium' | 'hard';
  progress: number;
} & Omit<ProgressRingProps, 'value' | 'color'>) => {
  const colorMap = {
    easy: 'difficulty-easy' as const,
    medium: 'difficulty-medium' as const,
    hard: 'difficulty-hard' as const
  };

  return (
    <ProgressRing
      value={progress}
      color={colorMap[difficulty]}
      {...props}
    />
  );
});

DifficultyProgressRing.displayName = "DifficultyProgressRing";