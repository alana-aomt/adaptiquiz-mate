import { useEffect, useRef, useState, useCallback } from 'react';

// Estender o tipo window.fetch para incluir nossa flag
declare global {
  interface Function {
    __diagnosticsIntercepted?: boolean;
  }
}

interface DiagnosticData {
  timestamp: string;
  event: 'visibility_change' | 'page_reload' | 'component_mount' | 'component_unmount' | 'network_request';
  details: {
    visibilityState?: DocumentVisibilityState;
    reloadCount?: number;
    componentName?: string;
    requestUrl?: string;
    requestMethod?: string;
    wasHidden?: boolean;
    timeHidden?: number;
  };
}

interface TabSwitchDiagnostics {
  diagnostics: DiagnosticData[];
  pageReloadCount: number;
  isCurrentlyVisible: boolean;
  timeHidden: number;
  clearDiagnostics: () => void;
  addNetworkRequest: (url: string, method?: string) => void;
  addComponentMount: (componentName: string) => void;
  addComponentUnmount: (componentName: string) => void;
}

const STORAGE_KEY = 'tab_switch_diagnostics';
const RELOAD_COUNT_KEY = 'page_reload_count';

export const useTabSwitchDiagnostics = (): TabSwitchDiagnostics => {
  const [diagnostics, setDiagnostics] = useState<DiagnosticData[]>([]);
  const [isCurrentlyVisible, setIsCurrentlyVisible] = useState<boolean>(!document.hidden);
  const [pageReloadCount, setPageReloadCount] = useState<number>(0);
  const [timeHidden, setTimeHidden] = useState<number>(0);
  
  const hiddenTimeRef = useRef<number | null>(null);
  const visibilityChangeCountRef = useRef<number>(0);

  const addDiagnostic = useCallback((diagnostic: Omit<DiagnosticData, 'timestamp'>) => {
    const newDiagnostic: DiagnosticData = {
      ...diagnostic,
      timestamp: new Date().toISOString(),
    };
    
    setDiagnostics(prev => {
      const updated = [...prev, newDiagnostic];
      // Manter apenas os últimos 50 registros para não sobrecarregar a memória
      const limited = updated.slice(-50);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(limited));
      return limited;
    });
  }, []);

  // Detectar reloads da página
  useEffect(() => {
    // Incrementar contador de reload na montagem
    const currentCount = parseInt(localStorage.getItem(RELOAD_COUNT_KEY) || '0', 10);
    const newCount = currentCount + 1;
    setPageReloadCount(newCount);
    localStorage.setItem(RELOAD_COUNT_KEY, newCount.toString());

    // Carregar diagnósticos salvos
    const savedDiagnostics = localStorage.getItem(STORAGE_KEY);
    if (savedDiagnostics) {
      try {
        const parsed = JSON.parse(savedDiagnostics);
        setDiagnostics(parsed);
      } catch (error) {
        console.warn('Erro ao carregar diagnósticos salvos:', error);
      }
    }

    addDiagnostic({
      event: 'page_reload',
      details: { reloadCount: newCount }
    });

    // Limpar contador após um tempo para resetar (opcional)
    const resetTimer = setTimeout(() => {
      localStorage.removeItem(RELOAD_COUNT_KEY);
    }, 5 * 60 * 1000); // 5 minutos

    return () => clearTimeout(resetTimer);
  }, [addDiagnostic]);

  // Monitorar mudanças de visibilidade da aba
  useEffect(() => {
    const handleVisibilityChange = () => {
      const now = Date.now();
      const wasHidden = document.hidden;
      visibilityChangeCountRef.current += 1;
      
      if (wasHidden) {
        // Aba ficou oculta
        hiddenTimeRef.current = now;
        setIsCurrentlyVisible(false);
        
        addDiagnostic({
          event: 'visibility_change',
          details: {
            visibilityState: document.visibilityState,
            wasHidden: true,
          }
        });
      } else {
        // Aba ficou visível
        setIsCurrentlyVisible(true);
        
        let hiddenDuration = 0;
        if (hiddenTimeRef.current) {
          hiddenDuration = now - hiddenTimeRef.current;
          setTimeHidden(prev => prev + hiddenDuration);
          hiddenTimeRef.current = null;
        }
        
        addDiagnostic({
          event: 'visibility_change',
          details: {
            visibilityState: document.visibilityState,
            wasHidden: false,
            timeHidden: hiddenDuration,
          }
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Também monitorar eventos de focus/blur da janela
    const handleFocus = () => {
      if (!document.hidden) {
        handleVisibilityChange();
      }
    };
    
    const handleBlur = () => {
      if (document.hidden) {
        handleVisibilityChange();
      }
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
    };
  }, [addDiagnostic]);

  // Interceptar requisições de rede (modo seguro)
  useEffect(() => {
    // Salvar referências originais
    const originalFetch = window.fetch;
    const originalXHROpen = XMLHttpRequest.prototype.open;
    
    // Interceptar fetch apenas se não há interceptação ativa
    if (!window.fetch.__diagnosticsIntercepted) {
      window.fetch = async (...args) => {
        try {
          const [resource, config] = args;
          const url = typeof resource === 'string' ? resource : resource.url;
          const method = config?.method || 'GET';
          
          // Evitar loop infinito filtrando URLs internas
          if (!url.includes('chrome-extension') && !url.includes('_vite') && !url.includes('localhost:8081/@')) {
            addDiagnostic({
              event: 'network_request',
              details: {
                requestUrl: url,
                requestMethod: method,
              }
            });
          }
          
          return originalFetch(...args);
        } catch (error) {
          console.warn('Erro na interceptação de fetch:', error);
          return originalFetch(...args);
        }
      };
      window.fetch.__diagnosticsIntercepted = true;
    }

    return () => {
      // Restaurar apenas se foi interceptado por nós
      if (window.fetch.__diagnosticsIntercepted) {
        window.fetch = originalFetch;
        delete window.fetch.__diagnosticsIntercepted;
      }
      XMLHttpRequest.prototype.open = originalXHROpen;
    };
  }, [addDiagnostic]);

  const clearDiagnostics = useCallback(() => {
    setDiagnostics([]);
    setTimeHidden(0);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(RELOAD_COUNT_KEY);
    setPageReloadCount(0);
  }, []);

  const addNetworkRequest = useCallback((url: string, method: string = 'GET') => {
    addDiagnostic({
      event: 'network_request',
      details: { requestUrl: url, requestMethod: method }
    });
  }, [addDiagnostic]);

  const addComponentMount = useCallback((componentName: string) => {
    addDiagnostic({
      event: 'component_mount',
      details: { componentName }
    });
  }, [addDiagnostic]);

  const addComponentUnmount = useCallback((componentName: string) => {
    addDiagnostic({
      event: 'component_unmount',
      details: { componentName }
    });
  }, [addDiagnostic]);

  return {
    diagnostics,
    pageReloadCount,
    isCurrentlyVisible,
    timeHidden,
    clearDiagnostics,
    addNetworkRequest,
    addComponentMount,
    addComponentUnmount,
  };
};