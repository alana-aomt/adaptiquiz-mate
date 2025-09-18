import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Activity, Eye, EyeOff, RefreshCw, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

interface SimpleEvent {
  timestamp: string;
  type: 'reload' | 'visibility' | 'focus';
  details: string;
}

export const SimpleTabDiagnostics: React.FC = () => {
  const [events, setEvents] = useState<SimpleEvent[]>([]);
  const [isVisible, setIsVisible] = useState(!document.hidden);
  const [isExpanded, setIsExpanded] = useState(true);
  const [reloadCount, setReloadCount] = useState(0);

  const addEvent = (type: SimpleEvent['type'], details: string) => {
    const newEvent: SimpleEvent = {
      timestamp: new Date().toLocaleTimeString(),
      type,
      details
    };
    setEvents(prev => [...prev.slice(-20), newEvent]);
  };

  // Carregar contador de reloads existente (sem incrementar)
  useEffect(() => {
    const count = parseInt(sessionStorage.getItem('diagnostic_reloads') || '0');
    setReloadCount(count);
    // Só adiciona evento se for um reload real da página
    if (count > 0) {
      addEvent('reload', `Reload #${count}`);
    }
  }, []);

  // Monitorar visibilidade
  useEffect(() => {
    const handleVisibilityChange = () => {
      const visible = !document.hidden;
      setIsVisible(visible);
      addEvent('visibility', visible ? 'Aba visível' : 'Aba oculta');
    };

    const handleFocus = () => {
      addEvent('focus', 'Janela em foco');
    };

    const handleBlur = () => {
      addEvent('focus', 'Janela perdeu foco');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  const clearData = () => {
    setEvents([]);
    setReloadCount(0);
    sessionStorage.removeItem('diagnostic_reloads');
    addEvent('reload', 'Dados limpos');
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'reload': return <RefreshCw className="h-3 w-3 text-red-500" />;
      case 'visibility': return isVisible ? <Eye className="h-3 w-3 text-blue-500" /> : <EyeOff className="h-3 w-3 text-blue-500" />;
      case 'focus': return <Activity className="h-3 w-3 text-green-500" />;
      default: return <Activity className="h-3 w-3" />;
    }
  };

  return (
    <div className="w-full">
      <Card className="bg-white/95 backdrop-blur border shadow-lg">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Diagnóstico Simples
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant={isVisible ? "default" : "secondary"} className="text-xs">
                {isVisible ? <Eye className="h-3 w-3 mr-1" /> : <EyeOff className="h-3 w-3 mr-1" />}
                {isVisible ? 'Visível' : 'Oculta'}
              </Badge>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setIsExpanded(!isExpanded)} 
                className="h-6 w-6 p-0"
              >
                {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </Button>
              <Button variant="outline" size="sm" onClick={clearData} className="h-6 w-6 p-0">
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>

        {isExpanded && (
          <CardContent className="space-y-3">
          {/* Métricas básicas */}
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Reloads:</span>
            <Badge variant={reloadCount > 3 ? "destructive" : "outline"} className="text-xs">
              {reloadCount}
            </Badge>
          </div>

          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Eventos:</span>
            <span className="font-mono">{events.length}</span>
          </div>

          {/* Log de eventos */}
          <div className="space-y-1">
            <div className="text-xs font-medium">Últimos eventos:</div>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {events.slice(-8).reverse().map((event, index) => (
                <div
                  key={`${event.timestamp}-${index}`}
                  className="flex items-center gap-2 text-xs p-1 rounded bg-muted/30"
                >
                  {getTypeIcon(event.type)}
                  <span className="font-mono text-muted-foreground">{event.timestamp}</span>
                  <span className="flex-1">{event.details}</span>
                </div>
              ))}
              {events.length === 0 && (
                <div className="text-center text-muted-foreground py-2 text-xs">
                  Aguardando eventos...
                </div>
              )}
            </div>
          </div>

          {/* Instruções rápidas */}
          <div className="text-xs text-muted-foreground border-t pt-2">
            <div>• Troque de abas e volte</div>
            <div>• Se reloads &gt; 3 = problema!</div>
            <div>• Acesse /diagnostics para mais info</div>
          </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
};