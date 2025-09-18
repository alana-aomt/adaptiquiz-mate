import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { User, Crown, GraduationCap } from 'lucide-react';

export type UserStatus = 'online' | 'offline' | 'away' | 'busy';
export type UserRole = 'student' | 'teacher' | 'admin';

interface UserAvatarProps {
  name?: string;
  email?: string;
  avatarUrl?: string;
  status?: UserStatus;
  role?: UserRole;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showStatus?: boolean;
  showRole?: boolean;
  showTooltip?: boolean;
  className?: string;
  onClick?: () => void;
}

const sizeClasses = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
  xl: 'h-16 w-16'
};

const statusColors = {
  online: 'bg-green-500 border-green-400',
  offline: 'bg-gray-400 border-gray-300',
  away: 'bg-yellow-500 border-yellow-400',
  busy: 'bg-red-500 border-red-400'
};

const statusIndicatorSizes = {
  sm: 'h-2 w-2',
  md: 'h-2.5 w-2.5',
  lg: 'h-3 w-3',
  xl: 'h-4 w-4'
};

const roleIcons = {
  student: GraduationCap,
  teacher: User,
  admin: Crown
};

const roleColors = {
  student: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
  teacher: 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400',
  admin: 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'
};

const getInitials = (name?: string, email?: string): string => {
  if (name) {
    return name
      .split(' ')
      .map(word => word[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }
  
  if (email) {
    return email[0].toUpperCase();
  }
  
  return 'U';
};

const formatDisplayName = (name?: string, email?: string): string => {
  if (name) return name;
  if (email) return email.split('@')[0];
  return 'Usuário';
};

const getStatusLabel = (status: UserStatus): string => {
  const labels = {
    online: 'Online',
    offline: 'Offline',
    away: 'Ausente',
    busy: 'Ocupado'
  };
  return labels[status];
};

const getRoleLabel = (role: UserRole): string => {
  const labels = {
    student: 'Aluno',
    teacher: 'Professor',
    admin: 'Administrador'
  };
  return labels[role];
};

export const UserAvatar = React.memo(({
  name,
  email,
  avatarUrl,
  status = 'offline',
  role = 'student',
  size = 'md',
  showStatus = true,
  showRole = false,
  showTooltip = true,
  className,
  onClick
}: UserAvatarProps) => {
  const initials = getInitials(name, email);
  const displayName = formatDisplayName(name, email);
  const RoleIcon = roleIcons[role];

  const avatarElement = (
    <div className={cn("relative inline-block", className)}>
      <Avatar 
        className={cn(
          sizeClasses[size],
          "cursor-pointer transition-all duration-200 hover:scale-105",
          onClick && "hover:ring-2 hover:ring-primary/20"
        )}
        onClick={onClick}
      >
        <AvatarImage src={avatarUrl} alt={displayName} />
        <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary font-medium">
          {initials}
        </AvatarFallback>
      </Avatar>

      {/* Status Indicator */}
      {showStatus && (
        <div
          className={cn(
            "absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-background",
            statusIndicatorSizes[size],
            statusColors[status]
          )}
          title={getStatusLabel(status)}
        />
      )}

      {/* Role Badge */}
      {showRole && (
        <div className="absolute -top-1 -right-1">
          <Badge 
            variant="secondary" 
            className={cn(
              "h-5 w-5 p-0 rounded-full flex items-center justify-center",
              roleColors[role]
            )}
          >
            <RoleIcon className="h-2.5 w-2.5" />
          </Badge>
        </div>
      )}
    </div>
  );

  if (!showTooltip) {
    return avatarElement;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {avatarElement}
        </TooltipTrigger>
        <TooltipContent>
          <div className="space-y-1">
            <p className="font-medium">{displayName}</p>
            {email && email !== name && (
              <p className="text-xs text-muted-foreground">{email}</p>
            )}
            <div className="flex items-center gap-2 text-xs">
              {showStatus && (
                <span className={cn(
                  "inline-flex items-center gap-1",
                  status === 'online' ? 'text-green-600' : 
                  status === 'away' ? 'text-yellow-600' :
                  status === 'busy' ? 'text-red-600' : 'text-gray-500'
                )}>
                  <div className={cn("h-1.5 w-1.5 rounded-full", statusColors[status].split(' ')[0])} />
                  {getStatusLabel(status)}
                </span>
              )}
              {showRole && (
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <RoleIcon className="h-3 w-3" />
                  {getRoleLabel(role)}
                </span>
              )}
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

UserAvatar.displayName = "UserAvatar";

// Group Avatar Component for showing multiple users
interface UserAvatarGroupProps {
  users: Array<{
    name?: string;
    email?: string;
    avatarUrl?: string;
    status?: UserStatus;
    role?: UserRole;
  }>;
  maxVisible?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const UserAvatarGroup = React.memo(({
  users,
  maxVisible = 3,
  size = 'sm',
  className
}: UserAvatarGroupProps) => {
  const visibleUsers = users.slice(0, maxVisible);
  const remainingCount = users.length - maxVisible;

  return (
    <div className={cn("flex -space-x-2", className)}>
      {visibleUsers.map((user, index) => (
        <UserAvatar
          key={index}
          {...user}
          size={size}
          showTooltip={true}
          className="ring-2 ring-background"
        />
      ))}
      
      {remainingCount > 0 && (
        <div className={cn(
          "flex items-center justify-center bg-muted rounded-full ring-2 ring-background text-xs font-medium text-muted-foreground",
          sizeClasses[size]
        )}>
          +{remainingCount}
        </div>
      )}
    </div>
  );
});

UserAvatarGroup.displayName = "UserAvatarGroup";