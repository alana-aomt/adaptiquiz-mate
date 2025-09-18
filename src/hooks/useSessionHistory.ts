import { useState, useEffect, useCallback } from 'react';
import { SupabaseService } from '@/services/supabase';

interface ClassQuizSession {
  id: number;
  student_id: string;
  student_name: string;
  class_id: number;
  quiz_id: number;
  score: number | null;
  total_questions: number;
  correct_answers: number;
  time_spent: number;
  questions: any[];
  created_at: string;
  classes: {
    id: number;
    name: string;
    teacher_id: string;
  };
}

interface Class {
  id: number;
  name: string;
  code: string;
  teacher_id: string;
  created_at: string;
}

// Estado global para as sessões
let globalSessions: ClassQuizSession[] = [];
let globalClasses: Class[] = [];
let globalHasLoaded = false;
let globalLoading = false;

export const useSessionHistory = () => {
  const [sessions, setSessions] = useState<ClassQuizSession[]>(globalSessions);
  const [classes, setClasses] = useState<Class[]>(globalClasses);
  const [loading, setLoading] = useState(globalLoading);
  const [hasLoaded, setHasLoaded] = useState(globalHasLoaded);

  const loadData = useCallback(async () => {
    if (globalHasLoaded || globalLoading) return;

    try {
      globalLoading = true;
      setLoading(true);

      // Obter usuário atual primeiro
      const user = await SupabaseService.getCurrentUser();
      if (!user) {
        globalLoading = false;
        setLoading(false);
        return;
      }

      const [sessionsData, classesData] = await Promise.all([
        SupabaseService.getRecentSessions(),
        SupabaseService.getTeacherClasses(user.id)
      ]);

      globalSessions = sessionsData.data || [];
      globalClasses = classesData.data || [];
      globalHasLoaded = true;
      globalLoading = false;

      setSessions(globalSessions);
      setClasses(globalClasses);
      setHasLoaded(true);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      globalLoading = false;
      setLoading(false);
    }
  }, []);

  const loadDataWithUser = useCallback(async (userId: string) => {
    if (globalHasLoaded || globalLoading) return;
    
    try {
      globalLoading = true;
      setLoading(true);
      
      const [sessionsData, classesData] = await Promise.all([
        SupabaseService.getRecentSessions(),
        SupabaseService.getTeacherClasses(userId)
      ]);
      
      globalSessions = sessionsData.data || [];
      globalClasses = classesData.data || [];
      globalHasLoaded = true;
      globalLoading = false;

      setSessions(globalSessions);
      setClasses(globalClasses);
      setHasLoaded(true);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      globalLoading = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!globalHasLoaded && !globalLoading) {
      loadData();
    } else if (globalHasLoaded) {
      setSessions(globalSessions);
      setClasses(globalClasses);
      setHasLoaded(true);
      setLoading(false);
    }
  }, [loadData]);

  return {
    sessions,
    classes,
    loading,
    hasLoaded,
    loadData,
    loadDataWithUser
  };
};
