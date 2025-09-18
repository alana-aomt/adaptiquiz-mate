import { useGlobalReloadCounter } from '@/hooks/useGlobalReloadCounter';

// Componente invisível que apenas executa o hook global
export const GlobalReloadTracker = () => {
  useGlobalReloadCounter();
  return null; // Não renderiza nada
};
