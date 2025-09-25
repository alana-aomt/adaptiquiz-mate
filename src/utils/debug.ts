// Utilitário para controle de logs de debug
// Os logs só aparecerão se DEBUG_MODE estiver ativo

const DEBUG_MODE = import.meta.env.VITE_DEBUG_MODE === 'true' || import.meta.env.DEV;

export const debugLog = {
  log: (...args: any[]) => {
    if (DEBUG_MODE) {
      console.log(...args);
    }
  },
  warn: (...args: any[]) => {
    if (DEBUG_MODE) {
      console.warn(...args);
    }
  },
  info: (...args: any[]) => {
    if (DEBUG_MODE) {
      console.info(...args);
    }
  },
  // console.error sempre aparece (para debugging crítico)
  error: console.error
};

// Função para verificar se está em modo debug
export const isDebugMode = () => DEBUG_MODE;

// Log de inicialização (apenas uma vez)
if (DEBUG_MODE) {
  console.log('🐛 DEBUG MODE ATIVO - Logs de desenvolvimento habilitados');
} else {
  console.log('🚀 PRODUÇÃO - Logs de debug desabilitados');
}
