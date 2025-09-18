import React, { useState, useCallback, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { Search, Filter, X, ChevronDown } from 'lucide-react';

export interface FilterOption {
  id: string;
  label: string;
  value: string;
  color?: string;
  count?: number;
}

export interface FilterGroup {
  id: string;
  label: string;
  options: FilterOption[];
  multiSelect?: boolean;
}

interface SearchBarProps {
  placeholder?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  filterGroups?: FilterGroup[];
  selectedFilters?: Record<string, string[]>;
  onFiltersChange?: (filters: Record<string, string[]>) => void;
  className?: string;
  showFilterCount?: boolean;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onClear?: () => void;
}

const sizeConfig = {
  sm: {
    input: 'h-8 text-sm',
    button: 'h-8 px-2 text-sm',
    badge: 'text-xs px-2 py-0.5'
  },
  md: {
    input: 'h-10 text-sm',
    button: 'h-10 px-3 text-sm',
    badge: 'text-xs px-2.5 py-1'
  },
  lg: {
    input: 'h-12 text-base',
    button: 'h-12 px-4 text-base',
    badge: 'text-sm px-3 py-1.5'
  }
};

export const SearchBar = React.memo(({
  placeholder = "Buscar...",
  value = "",
  onValueChange,
  filterGroups = [],
  selectedFilters = {},
  onFiltersChange,
  className,
  showFilterCount = true,
  size = 'md',
  disabled = false,
  onClear
}: SearchBarProps) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const sizeStyles = sizeConfig[size];

  const activeFiltersCount = useMemo(() => {
    return Object.values(selectedFilters).reduce(
      (count, filters) => count + filters.length,
      0
    );
  }, [selectedFilters]);

  const handleFilterChange = useCallback((groupId: string, optionValue: string, checked: boolean) => {
    const group = filterGroups.find(g => g.id === groupId);
    if (!group || !onFiltersChange) return;

    const currentFilters = selectedFilters[groupId] || [];
    
    let newFilters: string[];
    
    if (group.multiSelect) {
      if (checked) {
        newFilters = [...currentFilters, optionValue];
      } else {
        newFilters = currentFilters.filter(f => f !== optionValue);
      }
    } else {
      newFilters = checked ? [optionValue] : [];
    }

    onFiltersChange({
      ...selectedFilters,
      [groupId]: newFilters
    });
  }, [filterGroups, selectedFilters, onFiltersChange]);

  const handleClearFilter = useCallback((groupId: string, optionValue?: string) => {
    if (!onFiltersChange) return;

    const currentFilters = selectedFilters[groupId] || [];
    
    let newFilters: string[];
    if (optionValue) {
      newFilters = currentFilters.filter(f => f !== optionValue);
    } else {
      newFilters = [];
    }

    onFiltersChange({
      ...selectedFilters,
      [groupId]: newFilters
    });
  }, [selectedFilters, onFiltersChange]);

  const handleClearAll = useCallback(() => {
    if (onValueChange) onValueChange("");
    if (onFiltersChange) onFiltersChange({});
    if (onClear) onClear();
  }, [onValueChange, onFiltersChange, onClear]);

  const getActiveFilterLabels = useCallback(() => {
    const labels: Array<{ groupId: string; label: string; value: string; color?: string }> = [];
    
    Object.entries(selectedFilters).forEach(([groupId, values]) => {
      const group = filterGroups.find(g => g.id === groupId);
      if (group) {
        values.forEach(value => {
          const option = group.options.find(o => o.value === value);
          if (option) {
            labels.push({
              groupId,
              label: option.label,
              value: option.value,
              color: option.color
            });
          }
        });
      }
    });
    
    return labels;
  }, [selectedFilters, filterGroups]);

  const activeFilterLabels = getActiveFilterLabels();

  return (
    <div className={cn("space-y-3", className)}>
      {/* Search Input and Filter Button */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={placeholder}
            value={value}
            onChange={(e) => onValueChange?.(e.target.value)}
            className={cn("pl-9", sizeStyles.input)}
            disabled={disabled}
          />
          {value && (
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 p-0 hover:bg-transparent"
              onClick={() => onValueChange?.("")}
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>

        {filterGroups.length > 0 && (
          <DropdownMenu open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "relative",
                  sizeStyles.button,
                  activeFiltersCount > 0 && "border-primary bg-primary/5"
                )}
                disabled={disabled}
              >
                <Filter className="h-4 w-4 mr-2" />
                Filtros
                {showFilterCount && activeFiltersCount > 0 && (
                  <Badge className="ml-2 h-5 w-5 p-0 text-xs">
                    {activeFiltersCount}
                  </Badge>
                )}
                <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent className="w-56" align="end">
              {filterGroups.map((group, groupIndex) => (
                <div key={group.id}>
                  {groupIndex > 0 && <DropdownMenuSeparator />}
                  
                  <DropdownMenuLabel className="flex items-center justify-between">
                    {group.label}
                    {selectedFilters[group.id]?.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
                        onClick={() => handleClearFilter(group.id)}
                      >
                        Limpar
                      </Button>
                    )}
                  </DropdownMenuLabel>
                  
                  {group.options.map((option) => {
                    const isSelected = selectedFilters[group.id]?.includes(option.value) || false;
                    
                    return (
                      <DropdownMenuCheckboxItem
                        key={option.value}
                        checked={isSelected}
                        onCheckedChange={(checked) => 
                          handleFilterChange(group.id, option.value, checked)
                        }
                        className="cursor-pointer"
                      >
                        <div className="flex items-center justify-between w-full">
                          <span>{option.label}</span>
                          {option.count !== undefined && (
                            <span className="text-xs text-muted-foreground">
                              {option.count}
                            </span>
                          )}
                        </div>
                      </DropdownMenuCheckboxItem>
                    );
                  })}
                </div>
              ))}
              
              {activeFiltersCount > 0 && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="cursor-pointer text-muted-foreground"
                    onClick={handleClearAll}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Limpar tudo
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Active Filters */}
      {activeFilterLabels.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeFilterLabels.map((filter, index) => (
            <Badge
              key={`${filter.groupId}-${filter.value}-${index}`}
              variant="secondary"
              className={cn(
                "cursor-pointer hover:bg-red-100 hover:text-red-800 transition-colors",
                sizeStyles.badge,
                filter.color && `bg-${filter.color}-100 text-${filter.color}-800`
              )}
              onClick={() => handleClearFilter(filter.groupId, filter.value)}
            >
              {filter.label}
              <X className="h-3 w-3 ml-1" />
            </Badge>
          ))}
          
          {activeFilterLabels.length > 1 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-1 text-xs text-muted-foreground hover:text-foreground"
              onClick={handleClearAll}
            >
              Limpar todos
            </Button>
          )}
        </div>
      )}
    </div>
  );
});

SearchBar.displayName = "SearchBar";

// Quick Search Component for simple use cases
interface QuickSearchProps {
  placeholder?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

export const QuickSearch = React.memo(({
  placeholder = "Buscar...",
  value = "",
  onValueChange,
  className,
  size = 'md',
  disabled = false
}: QuickSearchProps) => {
  const sizeStyles = sizeConfig[size];

  return (
    <div className={cn("relative", className)}>
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder={placeholder}
        value={value}
        onChange={(e) => onValueChange?.(e.target.value)}
        className={cn("pl-9", sizeStyles.input)}
        disabled={disabled}
      />
      {value && (
        <Button
          variant="ghost"
          size="sm"
          className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 p-0 hover:bg-transparent"
          onClick={() => onValueChange?.("")}
        >
          <X className="h-3 w-3" />
        </Button>
      )}
    </div>
  );
});

QuickSearch.displayName = "QuickSearch";