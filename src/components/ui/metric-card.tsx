import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LucideIcon, TrendingUp, TrendingDown, Minus, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ChangeType = 'positive' | 'negative' | 'neutral';
export type MetricSize = 'sm' | 'md' | 'lg';

interface MiniChartData {
  value: number;
  timestamp?: string;
}

interface MetricCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon | React.ReactNode;
  iconBg?: string;
  iconColor?: string;
  change?: number;
  changeType?: ChangeType;
  changeLabel?: string;
  trend?: {
    value: number;
    label: string;
    isPositive?: boolean;
  };
  showMiniChart?: boolean;
  miniChartData?: MiniChartData[];
  size?: MetricSize;
  loading?: boolean;
  onClick?: () => void;
  subtitle?: string;
  className?: string;
  children?: React.ReactNode;
}

const sizeConfig = {
  sm: {
    card: "p-4",
    title: "text-sm",
    value: "text-xl",
    icon: "h-4 w-4",
    iconContainer: "p-2"
  },
  md: {
    card: "p-6",
    title: "text-sm",
    value: "text-2xl",
    icon: "h-5 w-5",
    iconContainer: "p-2"
  },
  lg: {
    card: "p-8",
    title: "text-base",
    value: "text-3xl",
    icon: "h-6 w-6",
    iconContainer: "p-3"
  }
};

const changeTypeConfig = {
  positive: {
    color: "text-green-600",
    bg: "bg-green-50",
    icon: TrendingUp,
    badgeColor: "bg-green-100 text-green-700"
  },
  negative: {
    color: "text-red-600",
    bg: "bg-red-50",
    icon: TrendingDown,
    badgeColor: "bg-red-100 text-red-700"
  },
  neutral: {
    color: "text-gray-600",
    bg: "bg-gray-50",
    icon: Minus,
    badgeColor: "bg-gray-100 text-gray-700"
  }
};

export const MetricCard = React.memo(({
  title,
  value,
  description,
  icon,
  iconBg = "bg-primary/10",
  iconColor = "text-primary",
  change,
  changeType = 'neutral',
  changeLabel,
  trend,
  showMiniChart = false,
  miniChartData = [],
  size = 'md',
  loading = false,
  onClick,
  subtitle,
  className,
  children
}: MetricCardProps) => {
  const sizeStyles = sizeConfig[size];
  const changeConfig = changeTypeConfig[changeType];
  const ChangeIcon = changeConfig.icon;
  const isClickable = !!onClick;

  // Loading state
  if (loading) {
    return (
      <Card className={cn(
        sizeStyles.card,
        "animate-pulse",
        isClickable && "cursor-pointer hover:shadow-md transition-shadow",
        className
      )}>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-16"></div>
          </div>
          <div className={cn("rounded-lg bg-gray-200", sizeStyles.iconContainer)}>
            <div className={cn("bg-gray-300 rounded", sizeStyles.icon)}></div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        sizeStyles.card,
        "shadow-card hover:shadow-lg transition-all duration-300",
        isClickable && "cursor-pointer hover:scale-[1.02]",
        className
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          {/* Title */}
          <p className={cn(
            "font-medium text-muted-foreground mb-1",
            sizeStyles.title
          )}>
            {title}
          </p>

          {/* Value */}
          <p className={cn(
            "font-bold text-gray-900 leading-none tracking-tight mb-2",
            sizeStyles.value
          )}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </p>

          {/* Description/Subtitle */}
          {(description || subtitle) && (
            <p className="text-xs text-muted-foreground mb-2">
              {description || subtitle}
            </p>
          )}

          {/* Change indicator - Enhanced version */}
          {(change !== undefined || changeLabel || trend) && (
            <div className="flex items-center space-x-2">
              {change !== undefined && (
                <Badge className={cn(
                  "text-xs px-2 py-1 font-medium",
                  changeConfig.badgeColor
                )}>
                  <ChangeIcon className="h-3 w-3 mr-1" />
                  {change > 0 ? '+' : ''}{change}%
                </Badge>
              )}

              {/* Legacy trend support */}
              {trend && (
                <div className={cn(
                  "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
                  trend.isPositive !== false
                    ? "text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/20"
                    : "text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/20"
                )}>
                  <span className={cn(
                    trend.isPositive !== false ? "text-green-600" : "text-red-600"
                  )}>
                    {trend.isPositive !== false ? "↗" : "↘"}
                  </span>
                  <span>
                    {Math.abs(trend.value)}% {trend.label}
                  </span>
                </div>
              )}

              {changeLabel && (
                <span className="text-xs text-gray-500">
                  {changeLabel}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Icon */}
        <div className="flex flex-col items-end space-y-2">
          {icon && (
            <div className={cn(
              "rounded-lg flex items-center justify-center",
              sizeStyles.iconContainer,
              iconBg
            )}>
              {React.isValidElement(icon) ? (
                <div className={cn(sizeStyles.icon, iconColor)}>
                  {icon}
                </div>
              ) : typeof icon === 'function' ? (
                React.createElement(icon as LucideIcon, {
                  className: cn(sizeStyles.icon, iconColor)
                })
              ) : (
                <Activity className={cn(sizeStyles.icon, iconColor)} />
              )}
            </div>
          )}

          {/* Mini Chart */}
          {showMiniChart && miniChartData.length > 0 && (
            <EnhancedMiniLineChart
              data={miniChartData}
              className="mt-2"
            />
          )}
        </div>
      </div>

      {children && (
        <div className="mt-4 pt-4 border-t border-border">
          {children}
        </div>
      )}
    </Card>
  );
});

MetricCard.displayName = "MetricCard";

// Enhanced Mini Chart for the new design system
const EnhancedMiniLineChart: React.FC<{ data: MiniChartData[]; className?: string }> = ({
  data,
  className
}) => {
  if (!data || data.length < 2) {
    return (
      <div className={cn("w-full h-8 bg-gray-100 rounded flex items-center justify-center", className)}>
        <Activity className="h-4 w-4 text-gray-400" />
      </div>
    );
  }

  const width = 60;
  const height = 20;
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue || 1;

  const points = data.map((point, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((point.value - minValue) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  const trend = data[data.length - 1].value > data[0].value ? 'up' :
                data[data.length - 1].value < data[0].value ? 'down' : 'stable';

  return (
    <div className={cn("flex items-center justify-center", className)}>
      <svg width={width} height={height} className="overflow-visible">
        <polyline
          points={points}
          fill="none"
          stroke={trend === 'up' ? '#10B981' : trend === 'down' ? '#EF4444' : '#6B7280'}
          strokeWidth="2"
          className="drop-shadow-sm"
        />
        {data.map((point, index) => {
          const x = (index / (data.length - 1)) * width;
          const y = height - ((point.value - minValue) / range) * height;
          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r="1.5"
              fill={trend === 'up' ? '#10B981' : trend === 'down' ? '#EF4444' : '#6B7280'}
            />
          );
        })}
      </svg>
    </div>
  );
};

// Legacy Mini Chart Components for MetricCard
export const MiniBarChart = React.memo(({ data, className }: {
  data: { label: string; value: number; color?: string }[];
  className?: string;
}) => {
  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div className={cn("flex items-end gap-1 h-8", className)}>
      {data.map((item, index) => (
        <div
          key={index}
          className="flex-1 flex flex-col items-center gap-1"
        >
          <div
            className={cn(
              "w-full rounded-sm transition-all duration-300",
              item.color || "bg-primary/20"
            )}
            style={{
              height: `${(item.value / maxValue) * 100}%`,
              minHeight: "2px"
            }}
          />
          <span className="text-xs text-muted-foreground truncate">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
});

MiniBarChart.displayName = "MiniBarChart";

export const MiniLineChart = React.memo(({ data, className }: {
  data: number[];
  className?: string;
}) => {
  const maxValue = Math.max(...data);
  const minValue = Math.min(...data);
  const range = maxValue - minValue || 1;
  
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = 100 - ((value - minValue) / range) * 100;
    return `${x},${y}`;
  }).join(' ');
  
  return (
    <div className={cn("h-8 w-full", className)}>
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="overflow-visible"
      >
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          points={points}
          className="text-primary"
        />
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.1" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon
          fill="url(#gradient)"
          points={`0,100 ${points} 100,100`}
          className="text-primary"
        />
      </svg>
    </div>
  );
});

MiniLineChart.displayName = "MiniLineChart";