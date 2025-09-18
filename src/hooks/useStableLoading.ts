import { useState, useCallback, useRef } from 'react';
import { usePageVisibility } from './usePageVisibility';

interface StableLoadingState {
  isLoading: boolean;
  hasLoaded: boolean;
  error: string | null;
}

export const useStableLoading = (initialLoading = false) => {
  const [state, setState] = useState<StableLoadingState>({
    isLoading: initialLoading,
    hasLoaded: false,
    error: null
  });

  const isVisible = usePageVisibility();
  const lastVisibilityRef = useRef(isVisible);

  const setLoading = useCallback((loading: boolean) => {
    setState(prev => ({
      ...prev,
      isLoading: loading,
      hasLoaded: prev.hasLoaded || !loading
    }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setState(prev => ({
      ...prev,
      error,
      isLoading: false
    }));
  }, []);

  const reset = useCallback(() => {
    setState({
      isLoading: false,
      hasLoaded: false,
      error: null
    });
  }, []);

  // Não mostrar loading se já carregou uma vez e é apenas mudança de visibilidade
  const shouldShowLoading = state.isLoading && (!state.hasLoaded || !isVisible);

  return {
    isLoading: shouldShowLoading,
    hasLoaded: state.hasLoaded,
    error: state.error,
    setLoading,
    setError,
    reset,
    isVisible
  };
};