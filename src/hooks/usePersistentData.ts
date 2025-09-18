import React, { useState, useCallback, useRef } from 'react';
import { usePageVisibility } from './usePageVisibility';

interface DataState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  lastFetch: number;
}

interface PersistentDataOptions {
  cacheTime?: number; // Cache time in milliseconds
  staleTime?: number; // Time before data is considered stale
  refetchOnPageVisible?: boolean;
}

export const usePersistentData = <T>(
  fetchFn: () => Promise<T>,
  key: string,
  options: PersistentDataOptions = {}
) => {
  const {
    cacheTime = 5 * 60 * 1000, // 5 minutes default
    staleTime = 30 * 1000, // 30 seconds default
    refetchOnPageVisible = true
  } = options;

  const isVisible = usePageVisibility();
  const lastVisibilityRef = useRef(isVisible);
  
  const [state, setState] = useState<DataState<T>>({
    data: null,
    loading: false,
    error: null,
    lastFetch: 0
  });

  const isStale = useCallback(() => {
    return Date.now() - state.lastFetch > staleTime;
  }, [state.lastFetch, staleTime]);

  const isExpired = useCallback(() => {
    return Date.now() - state.lastFetch > cacheTime;
  }, [state.lastFetch, cacheTime]);

  const fetchData = useCallback(async (force = false) => {
    // Don't fetch if data is fresh and not forced
    if (!force && state.data && !isStale() && !isExpired()) {
      return state.data;
    }

    // Don't show loading if we have cached data and it's not expired
    const shouldShowLoading = !state.data || isExpired() || force;
    
    if (shouldShowLoading) {
      setState(prev => ({ ...prev, loading: true, error: null }));
    }

    try {
      const data = await fetchFn();
      setState({
        data,
        loading: false,
        error: null,
        lastFetch: Date.now()
      });
      return data;
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error.message || 'Erro ao carregar dados'
      }));
      throw error;
    }
  }, [fetchFn, state.data, isStale, isExpired]);

  // Handle page visibility changes
  const handleVisibilityChange = useCallback(() => {
    if (isVisible && !lastVisibilityRef.current && refetchOnPageVisible) {
      // Page became visible, refetch if data is stale
      if (state.data && isStale()) {
        fetchData(false); // Don't force, respect cache logic
      }
    }
    lastVisibilityRef.current = isVisible;
  }, [isVisible, refetchOnPageVisible, state.data, isStale, fetchData]);

  // Effect for visibility changes
  React.useEffect(() => {
    handleVisibilityChange();
  }, [handleVisibilityChange]);

  const refetch = useCallback(() => fetchData(true), [fetchData]);
  
  const mutate = useCallback((newData: T) => {
    setState(prev => ({
      ...prev,
      data: newData,
      lastFetch: Date.now()
    }));
  }, []);

  return {
    data: state.data,
    loading: state.loading,
    error: state.error,
    fetchData,
    refetch,
    mutate,
    isStale: isStale(),
    isExpired: isExpired()
  };
};