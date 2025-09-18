import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  XCircle, 
  Play, 
  Pause, 
  Square,
  Circle,
  Zap,
  Shield,
  Target
} from 'lucide-react';

export type StatusVariant = 
  | 'success' 
  | 'warning' 
  | 'danger' 
  | 'info' 
  | 'secondary'
  | 'active'
  | 'inactive'
  | 'pending'
  | 'completed'
  | 'in-progress'
  | 'cancelled';

export type StatusSize = 'sm' | 'md' | 'lg';

interface StatusBadgeProps {
  variant: StatusVariant;
  size?: StatusSize;
  text?: string;
  icon?: LucideIcon;
  showIcon?: boolean;
  className?: string;
  children?: React.ReactNode;
  pulse?: boolean;
}

const variantConfig = {
  success: {
    className: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800',
    icon: CheckCircle,
    defaultText: 'Sucesso'
  },
  warning: {
    className: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800',
    icon: AlertCircle,
    defaultText: 'Atenção'
  },
  danger: {
    className: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
    icon: XCircle,
    defaultText: 'Erro'
  },
  info: {
    className: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
    icon: Circle,
    defaultText: 'Info'
  },
  secondary: {
    className: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700',
    icon: Circle,
    defaultText: 'Secundário'
  },
  active: {
    className: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800',
    icon: Zap,
    defaultText: 'Ativo'
  },
  inactive: {
    className: 'bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700',
    icon: Circle,
    defaultText: 'Inativo'
  },
  pending: {
    className: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800',
    icon: Clock,
    defaultText: 'Pendente'
  },
  completed: {
    className: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800',
    icon: CheckCircle,
    defaultText: 'Concluído'
  },
  'in-progress': {
    className: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800',
    icon: Play,
    defaultText: 'Em Andamento'
  },
  cancelled: {
    className: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800',
    icon: XCircle,
    defaultText: 'Cancelado'
  }
};

const sizeConfig = {
  sm: {
    className: 'text-xs px-2 py-0.5',
    iconSize: 'h-3 w-3'
  },
  md: {
    className: 'text-sm px-2.5 py-1',
    iconSize: 'h-4 w-4'
  },
  lg: {
    className: 'text-base px-3 py-1.5',
    iconSize: 'h-5 w-5'
  }
};

export const StatusBadge = React.memo(({
  variant,
  size = 'md',
  text,
  icon,
  showIcon = true,
  className,
  children,
  pulse = false
}: StatusBadgeProps) => {
  const config = variantConfig[variant];
  const sizeStyles = sizeConfig[size];
  const IconComponent = icon || config.icon;
  const displayText = text || config.defaultText;

  return (
    <Badge
      className={cn(
        config.className,
        sizeStyles.className,
        'border inline-flex items-center gap-1.5 font-medium',
        pulse && 'animate-pulse',
        className
      )}
    >
      {showIcon && IconComponent && (
        <IconComponent className={sizeStyles.iconSize} />
      )}
      {children || displayText}
    </Badge>
  );
});

StatusBadge.displayName = "StatusBadge";

// Specific badge variants for common use cases
export const DifficultyBadge = React.memo(({ 
  difficulty, 
  size = 'sm',
  className 
}: { 
  difficulty: 'easy' | 'medium' | 'hard';
  size?: StatusSize;
  className?: string;
}) => {
  const difficultyConfig = {
    easy: {
      variant: 'success' as StatusVariant,
      text: 'Fácil',
      icon: Target
    },
    medium: {
      variant: 'warning' as StatusVariant,
      text: 'Médio',
      icon: Target
    },
    hard: {
      variant: 'danger' as StatusVariant,
      text: 'Difícil',
      icon: Target
    }
  };

  const config = difficultyConfig[difficulty];

  return (
    <StatusBadge
      variant={config.variant}
      text={config.text}
      icon={config.icon}
      size={size}
      className={className}
    />
  );
});

DifficultyBadge.displayName = "DifficultyBadge";

export const QuizStatusBadge = React.memo(({ 
  status, 
  size = 'sm',
  className 
}: { 
  status: 'active' | 'draft' | 'archived' | 'scheduled';
  size?: StatusSize;
  className?: string;
}) => {
  const statusConfig = {
    active: {
      variant: 'active' as StatusVariant,
      text: 'Ativo',
      icon: Play
    },
    draft: {
      variant: 'secondary' as StatusVariant,
      text: 'Rascunho',
      icon: Circle
    },
    archived: {
      variant: 'inactive' as StatusVariant,
      text: 'Arquivado',
      icon: Square
    },
    scheduled: {
      variant: 'pending' as StatusVariant,
      text: 'Agendado',
      icon: Clock
    }
  };

  const config = statusConfig[status];

  return (
    <StatusBadge
      variant={config.variant}
      text={config.text}
      icon={config.icon}
      size={size}
      className={className}
    />
  );
});

QuizStatusBadge.displayName = "QuizStatusBadge";

export const SessionStatusBadge = React.memo(({ 
  status, 
  size = 'sm',
  className,
  pulse = false 
}: { 
  status: 'completed' | 'in-progress' | 'abandoned' | 'not-started';
  size?: StatusSize;
  className?: string;
  pulse?: boolean;
}) => {
  const statusConfig = {
    completed: {
      variant: 'completed' as StatusVariant,
      text: 'Completo',
      icon: CheckCircle
    },
    'in-progress': {
      variant: 'in-progress' as StatusVariant,
      text: 'Em Andamento',
      icon: Play
    },
    abandoned: {
      variant: 'warning' as StatusVariant,
      text: 'Abandonado',
      icon: Pause
    },
    'not-started': {
      variant: 'secondary' as StatusVariant,
      text: 'Não Iniciado',
      icon: Circle
    }
  };

  const config = statusConfig[status];

  return (
    <StatusBadge
      variant={config.variant}
      text={config.text}
      icon={config.icon}
      size={size}
      className={className}
      pulse={pulse && status === 'in-progress'}
    />
  );
});

SessionStatusBadge.displayName = "SessionStatusBadge";

export const RoleBadge = React.memo(({ 
  role, 
  size = 'sm',
  className 
}: { 
  role: 'student' | 'teacher' | 'admin';
  size?: StatusSize;
  className?: string;
}) => {
  const roleConfig = {
    student: {
      variant: 'info' as StatusVariant,
      text: 'Aluno',
      className: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800'
    },
    teacher: {
      variant: 'secondary' as StatusVariant,
      text: 'Professor',
      className: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800'
    },
    admin: {
      variant: 'warning' as StatusVariant,
      text: 'Admin',
      className: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800'
    }
  };

  const config = roleConfig[role];

  return (
    <StatusBadge
      variant={config.variant}
      text={config.text}
      icon={Shield}
      size={size}
      className={cn(config.className, className)}
    />
  );
});

RoleBadge.displayName = "RoleBadge";