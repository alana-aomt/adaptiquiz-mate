import React from 'react';
import { Card } from '@/components/ui/card';
import { UserAvatar } from '@/components/ui/user-avatar';
import { StatusBadge } from '@/components/ui/status-badge';
import { cn } from '@/lib/utils';
import { LucideIcon, Clock } from 'lucide-react';

interface TimelineItemProps {
  title: string;
  description?: string;
  timestamp: string | Date;
  user?: {
    name?: string;
    email?: string;
    avatarUrl?: string;
    role?: 'student' | 'teacher' | 'admin';
  };
  status?: 'completed' | 'in-progress' | 'abandoned' | 'not-started' | 'pending';
  icon?: LucideIcon;
  iconColor?: string;
  score?: number;
  maxScore?: number;
  duration?: string;
  metadata?: Record<string, any>;
  className?: string;
  onClick?: () => void;
  children?: React.ReactNode;
  showConnector?: boolean;
  isLast?: boolean;
}

const statusConfig = {
  completed: {
    color: 'bg-green-500',
    textColor: 'text-green-700'
  },
  'in-progress': {
    color: 'bg-blue-500',
    textColor: 'text-blue-700'
  },
  abandoned: {
    color: 'bg-yellow-500',
    textColor: 'text-yellow-700'
  },
  'not-started': {
    color: 'bg-gray-400',
    textColor: 'text-gray-600'
  },
  pending: {
    color: 'bg-orange-500',
    textColor: 'text-orange-700'
  }
};

const formatTimestamp = (timestamp: string | Date): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

  if (diffInHours < 1) {
    const diffInMinutes = Math.floor(diffInHours * 60);
    return diffInMinutes <= 1 ? 'Agora mesmo' : `${diffInMinutes} min atrás`;
  } else if (diffInHours < 24) {
    const hours = Math.floor(diffInHours);
    return `${hours}h atrás`;
  } else if (diffInHours < 48) {
    return 'Ontem';
  } else {
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
};

const formatScore = (score: number, maxScore: number): { percentage: number; color: string } => {
  const percentage = (score / maxScore) * 100;
  
  let color = 'text-red-600';
  if (percentage >= 80) color = 'text-green-600';
  else if (percentage >= 60) color = 'text-yellow-600';
  else if (percentage >= 40) color = 'text-orange-600';
  
  return { percentage, color };
};

export const TimelineItem = React.memo(({
  title,
  description,
  timestamp,
  user,
  status = 'completed',
  icon: Icon,
  iconColor,
  score,
  maxScore,
  duration,
  metadata,
  className,
  onClick,
  children,
  showConnector = true,
  isLast = false
}: TimelineItemProps) => {
  const statusStyle = statusConfig[status];
  const formattedTimestamp = formatTimestamp(timestamp);
  const scoreData = score !== undefined && maxScore !== undefined 
    ? formatScore(score, maxScore) 
    : null;

  return (
    <div className={cn("relative flex gap-4", className)}>
      {/* Timeline Connector */}
      <div className="flex flex-col items-center">
        {/* Icon/Status Indicator */}
        <div
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-full border-2 border-background shadow-sm",
            Icon ? (iconColor || statusStyle.color) : statusStyle.color
          )}
        >
          {Icon ? (
            <Icon className="h-4 w-4 text-white" />
          ) : (
            <div className="h-2 w-2 rounded-full bg-white" />
          )}
        </div>
        
        {/* Connector Line */}
        {showConnector && !isLast && (
          <div className="mt-2 h-full w-0.5 bg-border" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 pb-8">
        <Card 
          className={cn(
            "p-4 shadow-sm hover:shadow-md transition-all duration-200",
            onClick && "cursor-pointer hover:border-primary/50"
          )}
          onClick={onClick}
        >
          <div className="space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-foreground leading-tight">
                  {title}
                </h3>
                {description && (
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                    {description}
                  </p>
                )}
              </div>

              {status && (
                <StatusBadge
                  variant={status === 'completed' ? 'completed' : 
                           status === 'in-progress' ? 'in-progress' :
                           status === 'abandoned' ? 'warning' : 
                           status === 'pending' ? 'pending' : 'secondary'}
                  size="sm"
                />
              )}
            </div>

            {/* User and Metadata */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {user && (
                  <UserAvatar
                    name={user.name}
                    email={user.email}
                    avatarUrl={user.avatarUrl}
                    role={user.role}
                    size="sm"
                    showStatus={false}
                    showRole={true}
                  />
                )}
                
                <div className="text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formattedTimestamp}
                  </div>
                  {duration && (
                    <div className="text-xs mt-0.5">
                      Duração: {duration}
                    </div>
                  )}
                </div>
              </div>

              {/* Score Display */}
              {scoreData && (
                <div className="text-right">
                  <div className={cn("text-sm font-medium", scoreData.color)}>
                    {score}/{maxScore}
                  </div>
                  <div className={cn("text-xs", scoreData.color)}>
                    {scoreData.percentage.toFixed(0)}%
                  </div>
                </div>
              )}
            </div>

            {/* Additional Metadata */}
            {metadata && Object.keys(metadata).length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                {Object.entries(metadata).map(([key, value]) => (
                  <div key={key} className="text-xs text-muted-foreground">
                    <span className="font-medium">{key}:</span> {String(value)}
                  </div>
                ))}
              </div>
            )}

            {/* Custom Content */}
            {children}
          </div>
        </Card>
      </div>
    </div>
  );
});

TimelineItem.displayName = "TimelineItem";

// Timeline Container Component
interface TimelineProps {
  children: React.ReactNode;
  className?: string;
}

export const Timeline = React.memo(({ children, className }: TimelineProps) => {
  const childrenArray = React.Children.toArray(children);
  
  return (
    <div className={cn("space-y-0", className)}>
      {childrenArray.map((child, index) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<TimelineItemProps>, {
            key: index,
            isLast: index === childrenArray.length - 1
          });
        }
        return child;
      })}
    </div>
  );
});

Timeline.displayName = "Timeline";

// Compact Timeline Item for dense layouts
interface CompactTimelineItemProps {
  title: string;
  timestamp: string | Date;
  status?: 'completed' | 'in-progress' | 'abandoned' | 'not-started' | 'pending';
  score?: number;
  maxScore?: number;
  className?: string;
  onClick?: () => void;
}

export const CompactTimelineItem = React.memo(({
  title,
  timestamp,
  status = 'completed',
  score,
  maxScore,
  className,
  onClick
}: CompactTimelineItemProps) => {
  const statusStyle = statusConfig[status];
  const formattedTimestamp = formatTimestamp(timestamp);
  const scoreData = score !== undefined && maxScore !== undefined 
    ? formatScore(score, maxScore) 
    : null;

  return (
    <div 
      className={cn(
        "flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors",
        onClick && "cursor-pointer",
        className
      )}
      onClick={onClick}
    >
      {/* Status Indicator */}
      <div className={cn("h-2 w-2 rounded-full", statusStyle.color)} />
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {title}
        </p>
        <p className="text-xs text-muted-foreground">
          {formattedTimestamp}
        </p>
      </div>

      {/* Score */}
      {scoreData && (
        <div className={cn("text-xs font-medium", scoreData.color)}>
          {scoreData.percentage.toFixed(0)}%
        </div>
      )}
    </div>
  );
});

CompactTimelineItem.displayName = "CompactTimelineItem";