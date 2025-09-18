import React, { useEffect, useState } from 'react';
import { useTabSwitchDiagnostics } from '@/hooks/useTabSwitchDiagnostics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Activity, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  Network, 
  Component,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';

export const TabSwitchDiagnostics: React.FC = () => {
  const {
    diagnostics,
    pageReloadCount,
    isCurrentlyVisible,
    timeHidden,
    clearDiagnostics,
    addComponentMount,
    addComponentUnmount
  } = useTabSwitchDiagnostics();

  const [componentStates, setComponentStates] = useState<Record<string, boolean>>({});
  const [lastStateCheck, setLastStateCheck] = useState<string>('');

  // Registrar montagem/desmontagem deste componente
  useEffect(() => {
    addComponentMount('TabSwitchDiagnostics');
    return () => addComponentUnmount('TabSwitchDiagnostics');
  }, [addComponentMount, addComponentUnmount]);

  // Monitoramento de estado de componentes importantes (versão segura)
  useEffect(() => {
    const checkComponentStates = () => {
      try {
        const newStates = {
          'QueryClient': !!document.querySelector('[data-testid="query-client"]'),
          'BrowserRouter': window.location.pathname !== undefined,
          'AppWithAuth': !!document.querySelector('[data-component="app-with-auth"]'),
          'ReactRoot': !!document.getElementById('root')?.children.length,
        };
        
        setComponentStates(newStates);
        setLastStateCheck(new Date().toLocaleTimeString());
      } catch (error) {
        console.warn('Erro no monitoramento de componentes:', error);
      }
    };

    checkComponentStates();
    const interval = setInterval(checkComponentStates, 5000); // Reduzido para 5s
    return () => clearInterval(interval);
  }, []);

  const getEventIcon = (event: string) => {
    switch (event) {
      case 'visibility_change': return isCurrentlyVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />;
      case 'page_reload': return <RefreshCw className="h-4 w-4" />;
      case 'network_request': return <Network className="h-4 w-4" />;
      case 'component_mount':
      case 'component_unmount': return <Component className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getEventColor = (event: string) => {
    switch (event) {
      case 'visibility_change': return 'blue';
      case 'page_reload': return 'red';
      case 'network_request': return 'green';
      case 'component_mount': return 'emerald';
      case 'component_unmount': return 'orange';
      default: return 'gray';
    }
  };

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${(ms / 60000).toFixed(1)}min`;
  };

  const recentDiagnostics = diagnostics.slice(-10).reverse();
  const reloadEvents = diagnostics.filter(d => d.event === 'page_reload');
  const visibilityEvents = diagnostics.filter(d => d.event === 'visibility_change');
  const networkRequests = diagnostics.filter(d => d.event === 'network_request');

  const isReloadingTooMuch = pageReloadCount > 3;
  const hasRecentNetworkActivity = networkRequests.filter(
    n => Date.now() - new Date(n.timestamp).getTime() < 30000
  ).length > 0;

  return (
    <div className="fixed bottom-4 right-4 w-96 max-h-[80vh] z-50">
      <Card className="bg-white/95 backdrop-blur border shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Diagnóstico de Abas
              </CardTitle>
              <CardDescription className="text-xs">
                Monitoramento em tempo real
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={isCurrentlyVisible ? "default" : "secondary"} className="text-xs">
                {isCurrentlyVisible ? <Eye className="h-3 w-3 mr-1" /> : <EyeOff className="h-3 w-3 mr-1" />}
                {isCurrentlyVisible ? 'Visível' : 'Oculta'}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={clearDiagnostics}
                className="h-7 w-7 p-0"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Status Geral */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Reloads:</span>
                <Badge variant={isReloadingTooMuch ? "destructive" : "outline"} className="text-xs">
                  {pageReloadCount}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Tempo oculta:</span>
                <span className="font-mono">{formatDuration(timeHidden)}</span>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Eventos:</span>
                <span className="font-mono">{diagnostics.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Rede:</span>
                <Badge variant={hasRecentNetworkActivity ? "default" : "outline"} className="text-xs">
                  {networkRequests.length}
                </Badge>
              </div>
            </div>
          </div>

          {/* Alertas */}
          {isReloadingTooMuch && (
            <Alert className="py-2">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-xs">
                Muitos reloads detectados! Possível problema de memória ou código.
              </AlertDescription>
            </Alert>
          )}

          {/* Estado dos Componentes */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Component className="h-3 w-3" />
              <span className="text-xs font-medium">Estado dos Componentes</span>
              <Clock className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{lastStateCheck}</span>
            </div>
            <div className="grid grid-cols-2 gap-1 text-xs">
              {Object.entries(componentStates).map(([name, isActive]) => (
                <div key={name} className="flex items-center justify-between">
                  <span className="text-muted-foreground">{name}:</span>
                  {isActive ? (
                    <CheckCircle className="h-3 w-3 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-3 w-3 text-red-500" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Log de Eventos Recentes */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Activity className="h-3 w-3" />
              <span className="text-xs font-medium">Eventos Recentes</span>
            </div>
            <ScrollArea className="h-32">
              <div className="space-y-1">
                {recentDiagnostics.map((diagnostic, index) => (
                  <div
                    key={`${diagnostic.timestamp}-${index}`}
                    className="flex items-start gap-2 p-2 rounded border bg-muted/50 text-xs"
                  >
                    <div className="flex-shrink-0 mt-0.5">
                      {getEventIcon(diagnostic.event)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className={`text-xs bg-${getEventColor(diagnostic.event)}-50 text-${getEventColor(diagnostic.event)}-700 border-${getEventColor(diagnostic.event)}-200`}
                        >
                          {diagnostic.event}
                        </Badge>
                        <span className="text-muted-foreground font-mono text-xs">
                          {new Date(diagnostic.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="mt-1 text-muted-foreground">
                        {diagnostic.event === 'visibility_change' && (
                          <span>
                            {diagnostic.details.wasHidden ? 'Aba oculta' : 'Aba visível'}
                            {diagnostic.details.timeHidden && ` (${formatDuration(diagnostic.details.timeHidden)})`}
                          </span>
                        )}
                        {diagnostic.event === 'page_reload' && (
                          <span>Reload #{diagnostic.details.reloadCount}</span>
                        )}
                        {diagnostic.event === 'network_request' && (
                          <span className="truncate block">
                            {diagnostic.details.requestMethod} {diagnostic.details.requestUrl}
                          </span>
                        )}
                        {(diagnostic.event === 'component_mount' || diagnostic.event === 'component_unmount') && (
                          <span>{diagnostic.details.componentName}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {recentDiagnostics.length === 0 && (
                  <div className="text-center text-muted-foreground py-4 text-xs">
                    Nenhum evento registrado ainda
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};