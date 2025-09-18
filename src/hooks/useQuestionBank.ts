import { useState, useEffect, useCallback } from 'react';
import { SupabaseService } from '@/services/supabase';

interface Question {
  id: number;
  topic: string;
  question: string;
  options: string[];
  correct_answer: number;
  difficulty: string;
  explanation: string;
  created_at: string;
}

// Estado global para as questões
let globalQuestions: Question[] = [];
let globalTopics: string[] = [];
let globalHasLoaded = false;
let globalLoading = false;


export const useQuestionBank = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  const loadQuestions = useCallback(async () => {
    if (globalHasLoaded || globalLoading) return;
    
    try {
      globalLoading = true;
      setLoading(true);
      
      const { data, error } = await SupabaseService.getQuestionBank({
        topic: undefined,
        difficulty: undefined,
        search: undefined,
        page: 1,
        limit: 1000
      });
      
      if (error) {
        console.error('Erro ao carregar questões:', error);
        return;
      }

      globalQuestions = data?.questions || [];
      globalTopics = data?.topics || [];
      globalHasLoaded = true;
      globalLoading = false;


      setQuestions(globalQuestions);
      setTopics(globalTopics);
      setHasLoaded(true);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar questões:', error);
      globalLoading = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!globalHasLoaded && !globalLoading) {
      loadQuestions();
    } else if (globalHasLoaded) {
      setQuestions(globalQuestions);
      setTopics(globalTopics);
      setHasLoaded(true);
      setLoading(false);
    }
  }, [loadQuestions, globalHasLoaded, globalLoading]);

  return {
    questions,
    topics,
    loading,
    hasLoaded,
    loadQuestions
  };
};
