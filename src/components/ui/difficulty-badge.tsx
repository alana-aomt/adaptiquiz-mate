import React from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  CircleIcon,
  TriangleIcon,
  SquareIcon,
  Target,
  Zap,
  Flame
} from "lucide-react";

export type DifficultyLevel = 'easy' | 'medium' | 'hard';
export type BadgeVariant = 'default' | 'outline' | 'filled' | 'gradient';
export type BadgeSize = 'sm' | 'md' | 'lg';

interface DifficultyBadgeProps {
  level: DifficultyLevel;
  variant?: BadgeVariant;
  size?: BadgeSize;
  showIcon?: boolean;
  showLabel?: boolean;
  customLabel?: string;
  className?: string;
  onClick?: () => void;
}

const difficultyConfig = {
  easy: {
    label: "Fácil",
    icon: CircleIcon,
    colors: {
      default: "bg-difficulty-easy text-difficulty-easy-foreground",
      outline: "border-difficulty-easy text-difficulty-easy bg-transparent",
      filled: "bg-difficulty-easy text-difficulty-easy-foreground",
      gradient: "bg-quiz-gradient-success text-white"
    },
    iconColor: "text-difficulty-easy"
  },
  medium: {
    label: "Médio",
    icon: TriangleIcon,
    colors: {
      default: "bg-difficulty-medium text-difficulty-medium-foreground",
      outline: "border-difficulty-medium text-difficulty-medium bg-transparent",
      filled: "bg-difficulty-medium text-difficulty-medium-foreground",
      gradient: "bg-quiz-gradient-warning text-white"
    },
    iconColor: "text-difficulty-medium"
  },
  hard: {
    label: "Difícil",
    icon: SquareIcon,
    colors: {
      default: "bg-difficulty-hard text-difficulty-hard-foreground",
      outline: "border-difficulty-hard text-difficulty-hard bg-transparent",
      filled: "bg-difficulty-hard text-difficulty-hard-foreground",
      gradient: "bg-quiz-gradient-danger text-white"
    },
    iconColor: "text-difficulty-hard"
  }
};

const sizeConfig = {
  sm: {
    badge: "text-xs px-2 py-1 h-6",
    icon: "h-3 w-3",
    gap: "gap-1"
  },
  md: {
    badge: "text-sm px-3 py-1 h-7",
    icon: "h-4 w-4",
    gap: "gap-1.5"
  },
  lg: {
    badge: "text-base px-4 py-2 h-8",
    icon: "h-5 w-5",
    gap: "gap-2"
  }
};

export const DifficultyBadge = React.memo(({
  level,
  variant = 'default',
  size = 'md',
  showIcon = true,
  showLabel = true,
  customLabel,
  className,
  onClick,
  ...props
}: DifficultyBadgeProps) => {
  const config = difficultyConfig[level];
  const sizeStyles = sizeConfig[size];
  const Icon = config.icon;

  const label = customLabel || config.label;
  const colorClass = config.colors[variant];
  const isClickable = !!onClick;

  return (
    <Badge
      className={cn(
        sizeStyles.badge,
        colorClass,
        sizeStyles.gap,
        "inline-flex items-center font-medium transition-all duration-200",
        variant === 'outline' && "border-2",
        variant === 'gradient' && "shadow-md",
        isClickable && "cursor-pointer hover:scale-105 hover:shadow-md",
        className
      )}
      onClick={onClick}
      {...props}
    >
      {showIcon && (
        <Icon className={cn(
          sizeStyles.icon,
          variant === 'outline' ? config.iconColor : "currentColor"
        )} />
      )}
      {showLabel && (
        <span>{label}</span>
      )}
    </Badge>
  );
});

DifficultyBadge.displayName = "DifficultyBadge";

// Enhanced difficulty badge with additional visual indicators
export const EnhancedDifficultyBadge = React.memo(({
  level,
  showStars = false,
  showProgress = false,
  progress = 0,
  ...props
}: {
  level: DifficultyLevel;
  showStars?: boolean;
  showProgress?: boolean;
  progress?: number;
} & Omit<DifficultyBadgeProps, 'level'>) => {
  const starCount = level === 'easy' ? 1 : level === 'medium' ? 2 : 3;

  return (
    <div className="flex items-center space-x-2">
      <DifficultyBadge level={level} {...props} />

      {showStars && (
        <div className="flex items-center space-x-0.5">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={cn(
                "w-2 h-2 rounded-full",
                i < starCount
                  ? difficultyConfig[level].iconColor.replace('text-', 'bg-')
                  : "bg-gray-200"
              )}
            />
          ))}
        </div>
      )}

      {showProgress && progress > 0 && (
        <div className="text-xs text-gray-500">
          {progress}%
        </div>
      )}
    </div>
  );
});

EnhancedDifficultyBadge.displayName = "EnhancedDifficultyBadge";

// Interactive difficulty selector
export const DifficultySelector = React.memo(({
  selected,
  onSelect,
  disabled = false,
  showLabels = true,
  variant = 'outline',
  size = 'md',
  className
}: {
  selected?: DifficultyLevel;
  onSelect?: (level: DifficultyLevel) => void;
  disabled?: boolean;
  showLabels?: boolean;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
}) => {
  const levels: DifficultyLevel[] = ['easy', 'medium', 'hard'];

  return (
    <div className={cn("flex items-center space-x-2", className)}>
      {levels.map((level) => (
        <DifficultyBadge
          key={level}
          level={level}
          variant={selected === level ? 'filled' : variant}
          size={size}
          showLabel={showLabels}
          onClick={disabled ? undefined : () => onSelect?.(level)}
          className={cn(
            !disabled && "cursor-pointer",
            disabled && "opacity-50 cursor-not-allowed",
            selected === level && "ring-2 ring-offset-2",
            selected === level && level === 'easy' && "ring-difficulty-easy",
            selected === level && level === 'medium' && "ring-difficulty-medium",
            selected === level && level === 'hard' && "ring-difficulty-hard"
          )}
        />
      ))}
    </div>
  );
});

DifficultySelector.displayName = "DifficultySelector";

// Compact difficulty indicator for small spaces
export const DifficultyIndicator = React.memo(({
  level,
  className
}: {
  level: DifficultyLevel;
  className?: string;
}) => {
  const config = difficultyConfig[level];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center w-6 h-6 rounded-full",
        config.colors.filled,
        className
      )}
      title={config.label}
    >
      <Icon className="h-3 w-3" />
    </div>
  );
});

DifficultyIndicator.displayName = "DifficultyIndicator";

// Utility function to get difficulty level from score or other metrics
export const getDifficultyFromScore = (score: number): DifficultyLevel => {
  if (score >= 80) return 'easy';
  if (score >= 60) return 'medium';
  return 'hard';
};

// Utility function to get difficulty color classes
export const getDifficultyColors = (level: DifficultyLevel, variant: BadgeVariant = 'default') => {
  return difficultyConfig[level].colors[variant];
};