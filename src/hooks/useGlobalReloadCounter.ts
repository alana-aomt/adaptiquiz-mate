import { useEffect } from 'react';

// Hook global para incrementar contador de reloads apenas uma vez por carregamento da página
export const useGlobalReloadCounter = () => {
  useEffect(() => {
    // Incrementar contador apenas no carregamento inicial da página
    const count = parseInt(sessionStorage.getItem('diagnostic_reloads') || '0') + 1;
    sessionStorage.setItem('diagnostic_reloads', count.toString());
  }, []); // Executa apenas uma vez no mount
};
