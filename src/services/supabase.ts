import { createClient } from '@supabase/supabase-js';
import { debugLog } from '@/utils/debug';

// Configuração do Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Configuração do Supabase não encontrada. Verifique as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env');
}

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// Interceptor global para tratar erros de autenticação
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'TOKEN_REFRESHED') {
  } else if (event === 'SIGNED_OUT') {
    debugLog.log('👋 Usuário deslogado');
    // Limpar dados locais se necessário
    localStorage.removeItem('supabase.auth.token');
  }
});

// Interfaces para o banco de dados
export interface QuestionBank {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correct_answer: number;
  difficulty: 'easy' | 'medium' | 'hard';
  explanation: string;
  created_at: string;
  usage_count: number;
  success_rate: number;
}

export interface StudentSession {
  id: string;
  student_id: string;
  student_name: string;
  topic: string;
  start_time: string;
  end_time: string;
  total_questions: number;
  correct_answers: number;
  score: number;
  proficiency_level: string;
  questions: Array<{
    question_id: string;
    question: string;
    selected_answer: number;
    correct_answer: number;
    correct: boolean;
    difficulty: string;
    time_spent: number;
  }>;
  created_at: string;
  completed_at?: string;
  time_taken?: number;
  difficulty?: string;
  class_name?: string;
}

export interface Student {
  id: string;
  name: string;
  email?: string;
  class?: string;
  created_at: string;
}

// Novas interfaces para autenticação e turmas
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'teacher' | 'student';
  created_at?: string;
}

export interface Class {
  id?: number;
  teacher_id: string;
  name: string;
  class_code: string;
  description?: string;
  created_at?: string;
  member_count?: number;
  quiz_count?: number;
}

export interface ClassMember {
  id?: number;
  class_id: number;
  student_id: string;
  student_name: string;
  joined_at?: string;
  user_profiles?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export interface PreConfiguredQuiz {
  id?: number;
  class_id: number;
  title: string;
  topic: string;
  question_count: number;
  difficulty: 'easy' | 'medium' | 'hard';
  is_active: boolean;
  start_date?: string;
  end_date?: string;
  status: 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled';
  max_attempts: number;
  created_at?: string;
  time_limit_minutes?: number;
  className?: string;
  completion_count?: number;
  ai_provider?: string;
  question_source?: 'ia' | 'banco' | 'misto';
  classes?: {
    name: string;
  };
}

export interface ClassQuizSession {
  id?: number;
  class_id: number;
  quiz_id: number;
  student_id: string;
  student_name: string;
  topic: string;
  start_time: string;
  end_time: string;
  total_questions: number;
  correct_answers: number;
  score: number;
  proficiency_level: string;
  questions: any[];
  created_at?: string;
}

// Serviços para gerenciar dados
export class SupabaseService {
  
  // Método para detectar erros de conectividade
  static isNetworkError(error: any): boolean {
    if (!error) return false;
    
    const errorMessage = error.message?.toLowerCase() || '';
    const errorName = error.name?.toLowerCase() || '';
    
    return (
      errorMessage.includes('failed to fetch') ||
      errorMessage.includes('network error') ||
      errorMessage.includes('connection') ||
      errorMessage.includes('timeout') ||
      errorMessage.includes('offline') ||
      errorName.includes('network') ||
      errorName.includes('timeout') ||
      error.code === 'NETWORK_ERROR' ||
      error.code === 'TIMEOUT' ||
      error.code === 'CONNECTION_ERROR'
    );
  }

  // Método para tratar erros de conectividade
  static async handleNetworkError(error: any): Promise<boolean> {
    if (this.isNetworkError(error)) {
      console.warn('🌐 Erro de conectividade detectado:', error.message);
      
      // Verificar se está offline
      if (!navigator.onLine) {
        console.warn('📴 Usuário está offline');
        return true; // Erro tratado
      }
      
      // Tentar reconectar após um delay
      setTimeout(async () => {
        try {
          // Testar conectividade com uma requisição simples
          const response = await fetch(supabaseUrl + '/rest/v1/', {
            method: 'HEAD',
            headers: {
              'apikey': supabaseKey
            }
          });
          
          if (response.ok) {
            console.log('✅ Conectividade restaurada');
          }
        } catch (retryError) {
          console.warn('⚠️ Ainda sem conectividade:', retryError);
        }
      }, 2000);
      
      return true; // Erro tratado
    }
    
    return false; // Não é erro de rede
  }

  // Método para tratar erros de autenticação
  static async handleAuthError(error: any): Promise<boolean> {
    if (error?.message?.includes('Invalid Refresh Token') || 
        error?.message?.includes('Refresh Token Not Found') ||
        error?.message?.includes('JWT expired')) {
      
      console.warn('🔄 Token de autenticação expirado, fazendo logout automático...');
      
      try {
        // Fazer logout limpo
        await supabase.auth.signOut();
        
        // Limpar dados locais
        localStorage.clear();
        sessionStorage.clear();
        
        // Redirecionar para login
        window.location.href = '/';
        
        return true; // Indica que o erro foi tratado
      } catch (logoutError) {
        console.error('❌ Erro ao fazer logout:', logoutError);
        return false;
      }
    }
    
    return false; // Erro não relacionado à autenticação
  }
  
  // Salvar uma sessão de quiz
  static async saveQuizSession(session: Omit<StudentSession, 'id' | 'created_at'>): Promise<StudentSession> {
    
    const { data, error } = await supabase
      .from('quiz_sessions')
      .insert([session])
      .select()
      .single();

    if (error) {
      console.error('❌ Erro ao salvar sessão:', error);
      throw new Error(`Erro ao salvar sessão: ${error.message}`);
    }

    return data;
  }

  // Salvar questões no banco
  static async saveQuestions(questions: Array<{
    topic: string;
    question: string;
    options: string[];
    correct_answer: number;
    difficulty: 'easy' | 'medium' | 'hard';
    explanation: string;
  }>): Promise<QuestionBank[]> {
    const questionsToInsert = questions.map(q => ({
      ...q,
      usage_count: 0,
      success_rate: 0
    }));

    const { data, error } = await supabase
      .from('question_bank')
      .insert(questionsToInsert)
      .select();

    if (error) {
      console.error('Erro ao salvar questões:', error);
      throw new Error(`Erro ao salvar questões: ${error.message}`);
    }

    return data;
  }

  // Buscar sessões de alunos para o professor
  static async getTeacherSessions(teacherId: string): Promise<StudentSession[]> {
    try {
      // Buscar turmas do professor primeiro
      const { data: teacherClasses, error: classesError } = await this.getTeacherClasses(teacherId);
      if (classesError || !teacherClasses || teacherClasses.length === 0) {
        return [];
      }

      const classIds = teacherClasses.map(c => c.id).filter(id => id !== undefined);

      // Buscar sessões de todas as turmas do professor
      const { data: classSessions, error: sessionsError } = await supabase
        .from('class_quiz_sessions')
        .select('*')
        .in('class_id', classIds)
        .order('created_at', { ascending: false });

      if (sessionsError) {
        console.error('Erro ao buscar sessões do professor:', sessionsError);
        return [];
      }

      // Converter para o formato StudentSession
      const sessions: StudentSession[] = (classSessions || []).map(session => ({
        id: session.id,
        student_id: session.student_id,
        student_name: session.student_name,
        topic: session.topic,
        start_time: session.start_time,
        end_time: session.end_time,
        total_questions: session.total_questions,
        correct_answers: session.correct_answers,
        score: session.score,
        proficiency_level: session.proficiency_level,
        questions: session.questions || [],
        created_at: session.created_at,
        completed_at: session.end_time,
        time_taken: session.end_time && session.start_time ?
          new Date(session.end_time).getTime() - new Date(session.start_time).getTime() :
          0,
        difficulty: 'medium', // Default value, could be enhanced
        class_name: teacherClasses.find(c => c.id === session.class_id)?.name
      }));

      return sessions;
    } catch (error) {
      console.error('Erro ao buscar sessões do professor:', error);
      return [];
    }
  }

  // Buscar sessões de um aluno para um quiz específico
  static async getStudentQuizSessions(studentId: string, quizId: number): Promise<StudentSession[]> {
    debugLog.log('🔍 Buscando sessões para aluno e quiz:', { studentId, quizId });
    
    try {
      // Buscar sessões de classe para o quiz específico
      const { data: classSessions, error: classError } = await supabase
        .from('class_quiz_sessions')
        .select(`
          *,
          classes!inner(id, name),
          pre_configured_quizzes!inner(id, topic)
        `)
        .eq('student_id', studentId)
        .eq('quiz_id', quizId)
        .eq('is_completed', true)
        .order('created_at', { ascending: false });

      if (classError) {
        console.error('❌ Erro ao buscar sessões do quiz:', classError);
        return [];
      }

      debugLog.log('🔍 Sessões do quiz encontradas:', classSessions?.length || 0);

      // Converter para formato StudentSession
      const sessions: StudentSession[] = (classSessions || []).map(session => {
        // Calcular tempo de várias formas possíveis
        let timeTaken = 0;
        
        if (session.time_spent_seconds && session.time_spent_seconds > 0) {
          // Se temos time_spent_seconds, usar ele (em milliseconds)
          timeTaken = session.time_spent_seconds * 1000;
        } else if (session.completed_at && session.created_at) {
          // Calcular baseado na diferença entre created_at e completed_at
          const startTime = new Date(session.created_at).getTime();
          const endTime = new Date(session.completed_at).getTime();
          timeTaken = endTime - startTime;
        } else {
          // Fallback: estimar baseado no número de questões (1.5 min por questão)
          timeTaken = (session.total_questions || 5) * 1.5 * 60 * 1000;
        }

        return {
          id: session.id?.toString() || '',
          student_id: session.student_id,
          student_name: session.student_name || '',
          topic: session.topic,
          start_time: session.created_at,
          end_time: session.completed_at || session.created_at,
          total_questions: session.total_questions,
          correct_answers: session.correct_answers,
          score: session.score,
          proficiency_level: session.proficiency_level || 'intermediário',
          questions: session.questions || [],
          created_at: session.created_at,
          completed_at: session.completed_at,
          time_taken: timeTaken,
          difficulty: session.proficiency_level || 'medium',
          class_name: (session.classes as any)?.name
        };
      });

      return sessions;
    } catch (error) {
      console.error('❌ Erro ao buscar sessões do quiz:', error);
      return [];
    }
  }

  // Buscar sessões de um aluno
  static async getStudentSessions(studentId: string): Promise<StudentSession[]> {
    debugLog.log('🔍 Buscando sessões para aluno:', studentId);
    
    try {
      // Buscar sessões individuais
      let { data: normalSessions, error: normalError } = await supabase
        .from('quiz_sessions')
        .select('*')
        .eq('student_id', studentId)
        .order('created_at', { ascending: false });

      debugLog.log('🔍 Sessões individuais encontradas:', normalSessions?.length || 0);

      // Se não encontrar com o ID atual, buscar por nome do usuário
      if (!normalSessions || normalSessions.length === 0) {
        debugLog.log('🔄 Não encontrou com ID atual, buscando por nome...');
        const currentUser = await this.getCurrentUser();
        const userName = currentUser?.user_metadata?.name || currentUser?.email;
        debugLog.log('👤 Nome do usuário para busca:', userName);
        
        if (userName) {
          const { data: nameData, error: nameError } = await supabase
            .from('quiz_sessions')
            .select('*')
            .eq('student_name', userName)
            .order('created_at', { ascending: false });
          
          if (!nameError && nameData) {
            normalSessions = nameData;
            normalError = nameError;
          }
        }
      }

      // Buscar sessões de classe
      const { data: classSessions, error: classError } = await supabase
        .from('class_quiz_sessions')
        .select(`
          *,
          classes!inner(id, name)
        `)
        .eq('student_id', studentId)
        .order('created_at', { ascending: false });

      debugLog.log('🔍 Sessões de classe encontradas:', classSessions?.length || 0);

      // Converter sessões de classe para o formato padrão
      const convertedClassSessions: StudentSession[] = (classSessions || []).map(session => ({
        id: session.id.toString(),
        student_id: session.student_id,
        student_name: session.student_name,
        topic: session.topic,
        start_time: session.start_time,
        end_time: session.end_time,
        total_questions: session.total_questions,
        correct_answers: session.correct_answers,
        score: session.score,
        proficiency_level: session.proficiency_level,
        questions: session.questions || [],
        created_at: session.created_at,
        completed_at: session.end_time,
        time_taken: session.end_time && session.start_time ?
          new Date(session.end_time).getTime() - new Date(session.start_time).getTime() :
          0,
        difficulty: 'medium', // Default value
        class_name: session.classes?.name
      }));

      // Combinar todas as sessões
      const allSessions = [
        ...(normalSessions || []),
        ...convertedClassSessions
      ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      debugLog.log('📊 Total de sessões encontradas:', allSessions.length);
      debugLog.log('  - Sessões individuais:', normalSessions?.length || 0);
      debugLog.log('  - Sessões de classe:', classSessions?.length || 0);

      if (normalError) {
        console.error('❌ Erro ao buscar sessões individuais:', normalError);
      }
      if (classError) {
        console.error('❌ Erro ao buscar sessões de classe:', classError);
      }

      return allSessions;
      
    } catch (error) {
      console.error('❌ Erro geral em getStudentSessions:', error);
      // Em caso de erro, retornar array vazio em vez de quebrar
      return [];
    }
  }

  // Buscar sessões de classe de um aluno
  static async getStudentClassSessions(studentId: string): Promise<ClassQuizSession[]> {
    const { data, error } = await supabase
      .from('class_quiz_sessions')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar sessões de classe:', error);
      throw new Error(`Erro ao buscar sessões de classe: ${error.message}`);
    }

    return data || [];
  }

  // Calcular estatísticas do aluno
  static async getStudentStats(studentId: string) {
    try {
      const [sessions, classSessions] = await Promise.all([
        this.getStudentSessions(studentId),
        this.getStudentClassSessions(studentId)
      ]);

      const allSessions = [...sessions, ...classSessions];
      
      if (allSessions.length === 0) {
        return {
          totalQuizzesCompleted: 0,
          averageScore: 0,
          totalClasses: 0,
          weeklyProgress: [0, 0, 0, 0, 0, 0, 0],
          favoriteTopics: [],
          currentStreak: 0,
          timeSpentLearning: "0h"
        };
      }

      // Calcular estatísticas básicas
      const totalQuizzesCompleted = allSessions.length;
      const totalScore = allSessions.reduce((sum, session) => sum + (session.score || 0), 0);
      const averageScore = totalScore / totalQuizzesCompleted;

      // Calcular progresso semanal (últimos 7 dias)
      const now = new Date();
      const weeklyProgress = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const dayEnd = new Date(dayStart);
        dayEnd.setDate(dayEnd.getDate() + 1);

        const daySessions = allSessions.filter(session => {
          const sessionDate = new Date(session.created_at);
          return sessionDate >= dayStart && sessionDate < dayEnd;
        });

        const dayScore = daySessions.reduce((sum, session) => sum + (session.score || 0), 0);
        const dayAverage = daySessions.length > 0 ? dayScore / daySessions.length : 0;
        weeklyProgress.push(Math.round(dayAverage));
      }

      // Calcular streak atual
      let currentStreak = 0;
      const sortedSessions = allSessions.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      
      for (let i = 0; i < sortedSessions.length; i++) {
        const sessionDate = new Date(sortedSessions[i].created_at);
        const expectedDate = new Date(now);
        expectedDate.setDate(expectedDate.getDate() - i);
        
        if (sessionDate.toDateString() === expectedDate.toDateString()) {
          currentStreak++;
        } else {
          break;
        }
      }

      // Calcular tempo total de aprendizado
      const totalTimeSpent = allSessions.reduce((sum, session) => {
        const timeSpent = 'time_spent' in session ? (session.time_spent as number) || 0 : 0;
        return sum + timeSpent;
      }, 0);
      const hoursSpent = Math.round(totalTimeSpent / 3600); // Converter segundos para horas

      // Extrair tópicos favoritos das sessões
      const topicCounts: { [key: string]: number } = {};
      allSessions.forEach(session => {
        if (session.topic) {
          topicCounts[session.topic] = (topicCounts[session.topic] || 0) + 1;
        }
      });
      
      const favoriteTopics = Object.entries(topicCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3)
        .map(([topic]) => topic);

      return {
        totalQuizzesCompleted,
        averageScore: Math.round(averageScore),
        totalClasses: 0, // Será calculado separadamente
        weeklyProgress,
        favoriteTopics,
        currentStreak,
        timeSpentLearning: `${hoursSpent}h`
      };
    } catch (error) {
      console.error('Erro ao calcular estatísticas do aluno:', error);
      throw error;
    }
  }

  // Buscar todas as sessões (para professores)
  static async getAllSessions(): Promise<StudentSession[]> {
    const { data, error } = await supabase
      .from('quiz_sessions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar todas as sessões:', error);
      throw new Error(`Erro ao buscar sessões: ${error.message}`);
    }

    return data || [];
  }

  // Buscar questões por tópico
  static async getQuestionsByTopic(topic: string): Promise<QuestionBank[]> {
    const { data, error } = await supabase
      .from('question_bank')
      .select('*')
      .ilike('topic', `%${topic}%`)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Erro ao buscar questões:', error);
      throw new Error(`Erro ao buscar questões: ${error.message}`);
    }

    return data || [];
  }

  // Atualizar estatísticas de uma questão
  static async updateQuestionStats(questionId: string, correct: boolean): Promise<void> {
    // Primeiro, buscar a questão atual
    const { data: question, error: fetchError } = await supabase
      .from('question_bank')
      .select('usage_count, success_rate')
      .eq('id', questionId)
      .single();

    if (fetchError) {
      console.error('Erro ao buscar questão:', fetchError);
      return;
    }

    // Calcular novas estatísticas
    const newUsageCount = question.usage_count + 1;
    const currentSuccesses = Math.round((question.success_rate / 100) * question.usage_count);
    const newSuccesses = correct ? currentSuccesses + 1 : currentSuccesses;
    const newSuccessRate = (newSuccesses / newUsageCount) * 100;

    // Atualizar a questão
    const { error: updateError } = await supabase
      .from('question_bank')
      .update({
        usage_count: newUsageCount,
        success_rate: newSuccessRate
      })
      .eq('id', questionId);

    if (updateError) {
      console.error('Erro ao atualizar estatísticas da questão:', updateError);
    }
  }

  // Buscar estatísticas gerais
  static async getStatistics(): Promise<{
    totalSessions: number;
    totalStudents: number;
    averageScore: number;
    mostDifficultTopics: Array<{ topic: string; averageScore: number }>;
  }> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      console.warn('Usuário não autenticado para buscar estatísticas');
      return {
        totalSessions: 0,
        totalStudents: 0,
        averageScore: 0,
        mostDifficultTopics: []
      };
    }

    // Buscar turmas do professor para filtrar as sessões
    const { data: teacherClasses, error: classesError } = await supabase
      .from('classes')
      .select('id')
      .eq('teacher_id', user.user.id);

    if (classesError) {
      console.error('Erro ao buscar turmas do professor:', classesError);
      throw new Error(`Erro ao buscar turmas: ${classesError.message}`);
    }

    if (!teacherClasses || teacherClasses.length === 0) {
      return {
        totalSessions: 0,
        totalStudents: 0,
        averageScore: 0,
        mostDifficultTopics: []
      };
    }

    const classIds = teacherClasses.map(c => c.id);

    // Buscar sessões das turmas do professor com informações do quiz
    // Usar end_time IS NOT NULL como alternativa para is_completed = true
    const { data: sessions, error } = await supabase
      .from('class_quiz_sessions')
      .select(`
        *,
        pre_configured_quizzes!inner(
          topic
        )
      `)
      .in('class_id', classIds)
      .not('end_time', 'is', null);

    if (error) {
      console.error('Erro ao buscar estatísticas:', error);
      throw new Error(`Erro ao buscar estatísticas: ${error.message}`);
    }

    const totalSessions = sessions?.length || 0;
    const uniqueStudents = new Set(sessions?.map((s: any) => s.student_id) || []).size;
    const averageScore = sessions?.reduce((acc: number, s: any) => acc + (s.score || 0), 0) / totalSessions || 0;

    // Calcular tópicos mais difíceis
    const topicStats = sessions?.reduce((acc: any, session: any) => {
      const topic = session.pre_configured_quizzes?.topic || 'Sem tópico';
      if (!acc[topic]) {
        acc[topic] = { totalScore: 0, count: 0 };
      }
      acc[topic].totalScore += session.score || 0;
      acc[topic].count += 1;
      return acc;
    }, {} as Record<string, { totalScore: number; count: number }>) || {};

    const mostDifficultTopics = Object.entries(topicStats)
      .map(([topic, stats]) => ({
        topic,
        averageScore: (stats as { totalScore: number; count: number }).totalScore / (stats as { totalScore: number; count: number }).count
      }))
      .sort((a, b) => a.averageScore - b.averageScore)
      .slice(0, 5);

    return {
      totalSessions,
      totalStudents: uniqueStudents,
      averageScore,
      mostDifficultTopics
    };
  }

  // Métodos de autenticação
  static async signUp(email: string, password: string, name: string, role: 'teacher' | 'student') {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          role
        }
      }
    });
    return { data, error };
  }

  static async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { data, error };
  }

  static async signOut() {
    const { error } = await supabase.auth.signOut();
    return { error };
  }

  static async getCurrentUser() {
    try {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error) {
        // Verificar se é erro de conectividade primeiro
        const isNetworkError = this.isNetworkError(error);
        if (isNetworkError) {
          console.warn('🌐 Erro de conectividade ao obter usuário:', error.message);
          const networkHandled = await this.handleNetworkError(error);
          if (networkHandled) {
            return null; // Erro de rede tratado
          }
        }
        
        // Se é erro de sessão ausente, pode ser temporário - não logar como erro crítico
        if (error.message?.includes('Auth session missing')) {
          console.warn('⚠️ Sessão de autenticação ausente (pode ser temporário):', error.message);
          return null; // Retornar null em vez de lançar erro
        }
        
        console.error('❌ Erro ao obter usuário atual:', error);
        
        // Tentar tratar erro de autenticação
        const handled = await this.handleAuthError(error);
        if (handled) {
          return null; // Usuário foi deslogado automaticamente
        }
        
        throw error;
      }
      
      return user;
    } catch (error: any) {
      // Verificar se é erro de conectividade primeiro
      const isNetworkError = this.isNetworkError(error);
      if (isNetworkError) {
        console.warn('🌐 Erro de conectividade inesperado ao obter usuário:', error.message);
        const networkHandled = await this.handleNetworkError(error);
        if (networkHandled) {
          return null; // Erro de rede tratado
        }
      }
      
      // Se é erro de sessão ausente, pode ser temporário
      if (error.message?.includes('Auth session missing')) {
        console.warn('⚠️ Sessão de autenticação ausente (pode ser temporário):', error.message);
        return null; // Retornar null em vez de lançar erro
      }
      
      console.error('❌ Erro inesperado ao obter usuário:', error);
      
      // Tentar tratar erro de autenticação
      const handled = await this.handleAuthError(error);
      if (handled) {
        return null; // Usuário foi deslogado automaticamente
      }
      
      throw error;
    }
  }

  static async getUserProfile(userId: string) {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();
    return { data, error };
  }

  static async promoteToTeacher(userId: string) {
    const { data, error } = await supabase
      .from('user_profiles')
      .update({ role: 'teacher' })
      .eq('id', userId)
      .select()
      .single();
    return { data, error };
  }

  static async getAllUsers() {
    debugLog.log('Executando getAllUsers...');
    
    try {
      // Primeiro, tentar buscar da tabela user_profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from('user_profiles')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!profilesError && profilesData) {
        debugLog.log('Usuários encontrados na tabela user_profiles:', profilesData.length);
        return { data: profilesData, error: null };
      }

      // Se a tabela user_profiles não existir, buscar usuários das turmas
      debugLog.log('Tabela user_profiles não encontrada. Buscando usuários das turmas...');
      
      // Buscar professores das turmas
      const { data: teachers, error: teachersError } = await supabase
        .from('classes')
        .select('teacher_id, created_at')
        .order('created_at', { ascending: false });

      // Buscar alunos das turmas
      const { data: students, error: studentsError } = await supabase
        .from('class_members')
        .select('student_id, student_name, joined_at')
        .order('joined_at', { ascending: false });

      const users: any[] = [];

      // Adicionar professores únicos
      if (!teachersError && teachers) {
        const uniqueTeachers = teachers.filter((teacher, index, self) => 
          index === self.findIndex(t => t.teacher_id === teacher.teacher_id)
        );

        uniqueTeachers.forEach(teacher => {
          users.push({
            id: teacher.teacher_id,
            email: `professor-${teacher.teacher_id}@exemplo.com`,
            name: `Professor ${teacher.teacher_id.slice(0, 8)}`,
            role: 'teacher',
            created_at: teacher.created_at,
            last_sign_in_at: new Date().toISOString(),
            email_confirmed_at: new Date().toISOString(),
            is_active: true
          });
        });
      }

      // Adicionar alunos únicos
      if (!studentsError && students) {
        const uniqueStudents = students.filter((student, index, self) => 
          index === self.findIndex(s => s.student_id === student.student_id)
        );

        uniqueStudents.forEach(student => {
          users.push({
            id: student.student_id,
            email: `aluno-${student.student_id}@exemplo.com`,
            name: student.student_name || `Aluno ${student.student_id.slice(0, 8)}`,
            role: 'student',
            created_at: student.joined_at,
            last_sign_in_at: new Date().toISOString(),
            email_confirmed_at: new Date().toISOString(),
            is_active: true
          });
        });
      }

      debugLog.log('Usuários encontrados nas turmas:', users.length);
      return { data: users, error: null };
      
    } catch (error) {
      console.error('Erro geral ao buscar usuários:', error);
      return { data: [], error };
    }
  }

  static async getAllClasses() {
    const { data, error } = await supabase
      .from('classes')
      .select('*')
      .order('created_at', { ascending: false });
    return { data, error };
  }

  // Métodos de turmas
  static async createClass(classData: { teacher_id: string; name: string; description?: string }) {
    const code = this.generateClassCode();
    const { data, error } = await supabase
      .from('classes')
      .insert({
        teacher_id: classData.teacher_id,
        name: classData.name,
        code,
        description: classData.description
      })
      .select()
      .single();
    return { data, error };
  }

  static async getClassByCode(classCode: string) {
    const { data, error } = await supabase
      .from('classes')
      .select('*')
      .eq('code', classCode)
      .single();
    return { data, error };
  }

  static async getTeacherClasses(teacherId: string) {
    try {
      const { data: classes, error } = await supabase
        .from('classes')
        .select('*')
        .eq('teacher_id', teacherId)
        .order('created_at', { ascending: false });

      if (error || !classes) {
        return { data: [], error };
      }

      // Para cada turma, buscar contagens de membros e quizzes
      const classesWithCounts = await Promise.all(
        classes.map(async (classItem) => {
          // Contar membros da turma
          const { data: members, error: membersError } = await supabase
            .from('class_members')
            .select('id')
            .eq('class_id', classItem.id);

          // Contar quizzes da turma
          const { data: quizzes, error: quizzesError } = await supabase
            .from('pre_configured_quizzes')
            .select('id')
            .eq('class_id', classItem.id);

          return {
            ...classItem,
            member_count: membersError ? 0 : (members?.length || 0),
            quiz_count: quizzesError ? 0 : (quizzes?.length || 0)
          };
        })
      );

      return { data: classesWithCounts, error: null };
    } catch (error) {
      console.error('Erro ao carregar turmas do professor:', error);
      return { data: [], error };
    }
  }

  static async updateClass(classId: number, name: string, description?: string) {
    const { data, error } = await supabase
      .from('classes')
      .update({
        name,
        description
      })
      .eq('id', classId)
      .select()
      .single();
    return { data, error };
  }

  static async deleteClass(classId: number) {
    const { error } = await supabase
      .from('classes')
      .delete()
      .eq('id', classId);
    return { error };
  }

  static async joinClass(classId: number, studentId: string, studentName: string) {
    const { data, error } = await supabase
      .from('class_members')
      .insert({
        class_id: classId,
        student_id: studentId,
        student_name: studentName
      })
      .select()
      .single();
    return { data, error };
  }

  static async getClassMembers(classId: number) {
    try {
      const { data, error } = await supabase
        .from('class_members')
        .select('*')
        .eq('class_id', classId)
        .order('joined_at', { ascending: false });

      if (error) {
        return { data: null, error };
      }

      if (!data || data.length === 0) {
        return { data: [], error: null };
      }

      return { data, error: null };

    } catch (catchError) {
      return { data: null, error: catchError };
    }
  }

  static async getStudentClasses(studentId: string) {
    const { data, error } = await supabase
      .from('class_members')
      .select(`
        *,
        classes (*)
      `)
      .eq('student_id', studentId);
    return { data, error };
  }

  // Métodos de quizzes pré-configurados
  static async createPreConfiguredQuiz(
    classId: number,
    title: string,
    topic: string,
    questionCount: number,
    difficulty: 'easy' | 'medium' | 'hard',
    maxAttempts: number = 1,
    timeLimitMinutes: number = 15,
    startDate?: string,
    endDate?: string,
    status: 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled' = 'draft',
    aiProvider?: string,
    questionSource: 'ia' | 'banco' | 'misto' = 'misto'
  ) {
    const { data, error } = await supabase
      .from('pre_configured_quizzes')
      .insert({
        class_id: classId,
        title,
        topic,
        question_count: questionCount,
        difficulty,
        is_active: true,
        max_attempts: maxAttempts,
        start_date: startDate,
        end_date: endDate,
        status,
        ai_provider: aiProvider,
        question_source: questionSource,
        time_limit_minutes: timeLimitMinutes
      })
      .select()
      .single();
    return { data, error };
  }

  static async updatePreConfiguredQuiz(
    quizId: number,
    updates: {
      title?: string;
      topic?: string;
      question_count?: number;
      difficulty?: 'easy' | 'medium' | 'hard';
      is_active?: boolean;
      start_date?: string;
      end_date?: string;
      status?: 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled';
      max_attempts?: number;
      ai_provider?: string;
      question_source?: 'ia' | 'banco' | 'misto';
      time_limit_minutes?: number;
    }
  ) {
    // Filtrar apenas campos que existem na tabela atual
    const safeUpdates: any = {};
    
    if (updates.title !== undefined) safeUpdates.title = updates.title;
    if (updates.topic !== undefined) safeUpdates.topic = updates.topic;
    if (updates.question_count !== undefined) safeUpdates.question_count = updates.question_count;
    if (updates.difficulty !== undefined) safeUpdates.difficulty = updates.difficulty;
    if (updates.is_active !== undefined) safeUpdates.is_active = updates.is_active;
    
    // Campos novos - só incluir se não forem null/undefined/vazios
    if (updates.start_date !== undefined && updates.start_date !== null && updates.start_date !== '') {
      safeUpdates.start_date = updates.start_date;
    }
    if (updates.end_date !== undefined && updates.end_date !== null && updates.end_date !== '') {
      safeUpdates.end_date = updates.end_date;
    }
    if (updates.status !== undefined) {
      safeUpdates.status = updates.status;
    }
    if (updates.max_attempts !== undefined && updates.max_attempts > 0) {
      safeUpdates.max_attempts = updates.max_attempts;
    }
    if (updates.ai_provider !== undefined) {
      safeUpdates.ai_provider = updates.ai_provider;
    }
    if (updates.question_source !== undefined) {
      safeUpdates.question_source = updates.question_source;
    }
    if (updates.time_limit_minutes !== undefined && updates.time_limit_minutes > 0) {
      safeUpdates.time_limit_minutes = updates.time_limit_minutes;
    }

    debugLog.log('Atualizando quiz com campos seguros:', safeUpdates);

    // Se não há campos para atualizar, retornar sucesso
    if (Object.keys(safeUpdates).length === 0) {
      debugLog.log('Nenhum campo para atualizar');
      return { data: null, error: null };
    }

    const { data, error } = await supabase
      .from('pre_configured_quizzes')
      .update(safeUpdates)
      .eq('id', quizId)
      .select()
      .single();

    if (error) {
      console.error('Erro ao atualizar quiz:', error);
      throw new Error(`Erro ao atualizar quiz: ${error.message}`);
    }

    return { data, error };
  }

  static async deletePreConfiguredQuiz(quizId: number) {
    const { error } = await supabase
      .from('pre_configured_quizzes')
      .delete()
      .eq('id', quizId);
    return { error };
  }

  // Verificar se o aluno ainda pode tentar o quiz
  static async canStudentAttemptQuiz(studentId: string, quizId: number): Promise<{ canAttempt: boolean; attemptsUsed: number; maxAttempts: number }> {
    try {
      // Buscar informações do quiz
      const { data: quiz, error: quizError } = await supabase
        .from('pre_configured_quizzes')
        .select('max_attempts')
        .eq('id', quizId)
        .single();

      if (quizError || !quiz) {
        return { canAttempt: false, attemptsUsed: 0, maxAttempts: 0 };
      }

      // Contar tentativas do aluno
      const { data: attempts, error: attemptsError } = await supabase
        .from('class_quiz_sessions')
        .select('id')
        .eq('student_id', studentId)
        .eq('quiz_id', quizId);

      if (attemptsError) {
        return { canAttempt: false, attemptsUsed: 0, maxAttempts: quiz.max_attempts };
      }

      const attemptsUsed = attempts?.length || 0;
      const canAttempt = attemptsUsed < quiz.max_attempts;

      return { canAttempt, attemptsUsed, maxAttempts: quiz.max_attempts };
    } catch (error) {
      console.error('Erro ao verificar tentativas:', error);
      return { canAttempt: false, attemptsUsed: 0, maxAttempts: 0 };
    }
  }

  // Função para buscar informações de tentativas de múltiplos quizzes
  static async getStudentQuizAttempts(studentId: string, quizIds: number[]): Promise<Record<number, { attemptsUsed: number; maxAttempts: number; canAttempt: boolean }>> {
    try {
      const result: Record<number, { attemptsUsed: number; maxAttempts: number; canAttempt: boolean }> = {};
      
      for (const quizId of quizIds) {
        const attemptInfo = await this.canStudentAttemptQuiz(studentId, quizId);
        result[quizId] = attemptInfo;
      }
      
      return result;
    } catch (error) {
      console.error('Erro ao buscar tentativas dos quizzes:', error);
      return {};
    }
  }

  static async getClassQuizzes(classId: number) {
    const { data, error } = await supabase
      .from('pre_configured_quizzes')
      .select('*')
      .eq('class_id', classId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });
    return { data, error };
  }

  // Função específica para alunos - apenas quizzes com status 'active'
  static async getActiveClassQuizzes(classId: number) {
    const { data, error } = await supabase
      .from('pre_configured_quizzes')
      .select('*')
      .eq('class_id', classId)
      .eq('is_active', true)
      .eq('status', 'active')
      .order('created_at', { ascending: false });
    return { data, error };
  }

  static async getQuizById(quizId: number) {
    const { data, error } = await supabase
      .from('pre_configured_quizzes')
      .select('*')
      .eq('id', quizId)
      .single();
    return { data, error };
  }

  static async updateQuizStatus(quizId: number, isActive: boolean) {
    const { data, error } = await supabase
      .from('pre_configured_quizzes')
      .update({ is_active: isActive })
      .eq('id', quizId)
      .select()
      .single();
    return { data, error };
  }

  static async saveClassQuizSession(sessionData: any) {
    const { data, error } = await supabase
      .from('class_quiz_sessions')
      .insert(sessionData)
      .select()
      .single();
    return { data, error };
  }

  // Buscar todas as questões para estatísticas (sem paginação)
  static async getAllQuestions() {
    try {
      const { data, error } = await supabase
        .from('question_bank')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar todas as questões:', error);
        return { data: null, error };
      }

      return { data, error };
    } catch (error) {
      console.error('Erro ao buscar todas as questões:', error);
      return { data: null, error };
    }
  }

  // Buscar questões do banco com filtros
  static async getQuestionBank(filters: {
    topic?: string;
    difficulty?: string;
    search?: string;
    page?: number;
    limit?: number;
  } = {}) {
    const { topic, difficulty, search, page = 1, limit = 10 } = filters;
    const offset = (page - 1) * limit;

    try {
      let query = supabase
        .from('question_bank')
        .select('*', { count: 'exact' });

      // Aplicar filtros
      if (topic) {
        query = query.eq('topic', topic);
      }
      if (difficulty) {
        query = query.eq('difficulty', difficulty);
      }
      if (search) {
        query = query.or(`question.ilike.%${search}%,topic.ilike.%${search}%`);
      }

      // Aplicar paginação e ordenação
      query = query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      const { data, error, count } = await query;

      if (error) {
        console.error('Erro ao buscar questões:', error);
        return { data: null, error };
      }

      // Buscar tópicos únicos para filtros
      const { data: topicsData, error: topicsError } = await supabase
        .from('question_bank')
        .select('topic')
        .order('topic');

      const topics = topicsData 
        ? [...new Set(topicsData.map(t => t.topic))].sort()
        : [];

      const totalPages = Math.ceil((count || 0) / limit);

      return {
        data: {
          questions: data || [],
          topics,
          totalPages,
          currentPage: page,
          totalCount: count || 0
        },
        error: null
      };
    } catch (error) {
      console.error('Erro geral ao buscar questões:', error);
      return { data: null, error };
    }
  }

  // Salvar questão individual no banco de dados
  static async saveQuestionToDatabase(question: {
    topic: string;
    question: string;
    options: string[];
    correct_answer: number;
    difficulty: string;
    explanation?: string;
  }) {
    try {
      const { data, error } = await supabase
        .from('question_bank')
        .insert({
          topic: question.topic,
          question: question.question,
          options: question.options,
          correct_answer: question.correct_answer,
          difficulty: question.difficulty,
          explanation: question.explanation || ''
        })
        .select()
        .single();

      return { data, error };
    } catch (error) {
      console.error('Erro ao salvar questão no banco:', error);
      return { data: null, error };
    }
  }

  // Salvar múltiplas questões no banco de dados
  static async saveQuestionsToDatabase(questions: Array<{
    topic: string;
    question: string;
    options: string[];
    correct_answer: number;
    difficulty: string;
    explanation?: string;
  }>) {
    try {
      debugLog.log('📋 Primeira questão recebida:', questions[0]);
      
      const questionsToInsert = questions.map(q => ({
        topic: q.topic,
        question: q.question,
        options: q.options,
        correct_answer: q.correct_answer,
        difficulty: q.difficulty,
        explanation: q.explanation || ''
      }));

      debugLog.log('🔍 Primeira questão para inserir:', questionsToInsert[0]);

      const { data, error } = await supabase
        .from('question_bank')
        .insert(questionsToInsert)
        .select();

      if (error) {
        console.error('❌ Erro detalhado do Supabase:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint
        });
      } else {
      }

      return { data, error };
    } catch (error) {
      console.error('❌ Erro ao salvar questões no banco:', error);
      return { data: null, error };
    }
  }

  // Métodos para quizzes por usuário
  static async getTeacherQuizzes(teacherId: string) {
    try {
      // Buscar turmas do professor primeiro
      const { data: teacherClasses, error: classesError } = await this.getTeacherClasses(teacherId);
      if (classesError || !teacherClasses) {
        return [];
      }

      if (teacherClasses.length === 0) {
        return [];
      }

      const classIds = teacherClasses.map(c => c.id).filter(id => id !== undefined);

      const { data: quizzes, error } = await supabase
        .from('pre_configured_quizzes')
        .select(`
          *,
          classes!inner(name)
        `)
        .in('class_id', classIds)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar quizzes do professor:', error);
        return [];
      }

      // Adicionar nome da classe aos quizzes
      const quizzesWithClassName = quizzes?.map(quiz => ({
        ...quiz,
        className: quiz.classes?.name || 'Turma não encontrada',
        time_limit_minutes: quiz.time_limit_minutes || 15
      })) || [];

      return quizzesWithClassName;
    } catch (error) {
      console.error('Erro ao buscar quizzes do professor:', error);
      return [];
    }
  }

  static async getStudentQuizzes(studentId: string) {
    try {
      // Buscar turmas do aluno primeiro
      const { data: studentClasses, error: classesError } = await this.getStudentClasses(studentId);
      if (classesError || !studentClasses) {
        return [];
      }

      if (studentClasses.length === 0) {
        return [];
      }

      const classIds = studentClasses.map(member => member.classes?.id).filter(id => id !== undefined);

      const { data: quizzes, error } = await supabase
        .from('pre_configured_quizzes')
        .select(`
          *,
          classes!inner(name)
        `)
        .in('class_id', classIds)
        .eq('is_active', true)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar quizzes do aluno:', error);
        return [];
      }

      // Para cada quiz, verificar quantas tentativas o aluno já fez
      const quizzesWithAttempts = await Promise.all(
        (quizzes || []).map(async (quiz) => {
          // Buscar tentativas do aluno para este quiz
          const { data: attempts, error: attemptsError } = await supabase
            .from('class_quiz_sessions')
            .select('id')
            .eq('quiz_id', quiz.id)
            .eq('student_id', studentId);

          const attemptsCount = attemptsError ? 0 : (attempts?.length || 0);
          const remainingAttempts = Math.max(0, (quiz.max_attempts || 1) - attemptsCount);

          return {
            ...quiz,
            className: quiz.classes?.name || 'Turma não encontrada',
            time_limit_minutes: quiz.time_limit_minutes || 15,
            attempts_made: attemptsCount,
            attempts_remaining: remainingAttempts,
            can_attempt: remainingAttempts > 0
          };
        })
      );

      return quizzesWithAttempts;
    } catch (error) {
      console.error('Erro ao buscar quizzes do aluno:', error);
      return [];
    }
  }

  // Buscar resultados de um quiz específico
  static async getQuizResults(quizId: number) {
    try {
      const { data, error } = await supabase
        .from('class_quiz_sessions')
        .select(`
          *,
          classes!inner(
            id,
            name
          )
        `)
        .eq('quiz_id', quizId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar resultados do quiz:', error);
        return { data: null, error };
      }

      return { data, error: null };
    } catch (error) {
      console.error('Erro ao buscar resultados do quiz:', error);
      return { data: null, error };
    }
  }

  // Buscar detalhes completos de uma sessão específica
  static async getSessionDetails(sessionId: number | string): Promise<{ data: StudentSession | ClassQuizSession | null; error: any }> {
    try {
      // Verificar se usuário está autenticado
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) {
        return { data: null, error: { message: 'Usuário não autenticado' } };
      }

      // Garantir que sessionId seja um número
      const numericSessionId = typeof sessionId === 'string' ? parseInt(sessionId) : sessionId;
      if (isNaN(numericSessionId)) {
        return { data: null, error: { message: 'ID da sessão inválido' } };
      }

      debugLog.log('🔍 Buscando detalhes da sessão:', numericSessionId, 'para usuário:', user.user.id);

      // PRIMEIRO: Tentar buscar em class_quiz_sessions (sessões de turma)
      // Buscar todas as turmas onde o usuário é professor OU aluno
      
      // 1. Buscar turmas onde o usuário é aluno
      const { data: userClassesAsStudent, error: studentClassesError } = await supabase
        .from('class_members')
        .select(`
          class_id,
          classes!inner(id, name, teacher_id)
        `)
        .eq('student_id', user.user.id);

      // 2. Buscar turmas onde o usuário é professor
      const { data: userClassesAsTeacher, error: teacherClassesError } = await supabase
        .from('classes')
        .select('id, name, teacher_id')
        .eq('teacher_id', user.user.id);

      if (studentClassesError) {
        console.error('❌ Erro ao buscar turmas como aluno:', studentClassesError);
      }
      if (teacherClassesError) {
        console.error('❌ Erro ao buscar turmas como professor:', teacherClassesError);
      }

      // Combinar IDs de turmas (como aluno + como professor)
      const studentClassIds = userClassesAsStudent?.map(uc => uc.class_id) || [];
      const teacherClassIds = userClassesAsTeacher?.map(uc => uc.id) || [];
      const allClassIds = [...new Set([...studentClassIds, ...teacherClassIds])];

      debugLog.log('🔍 Turmas do usuário:', {
        comoAluno: studentClassIds,
        comoProfessor: teacherClassIds,
        todas: allClassIds
      });

      // Buscar sessões de turma onde o usuário participa
      if (allClassIds.length > 0) {
        debugLog.log('🔍 Buscando em class_quiz_sessions para turmas:', allClassIds);
        const { data: classSession, error: classError } = await supabase
          .from('class_quiz_sessions')
          .select(`
            *,
            classes!inner(id, name, teacher_id),
            pre_configured_quizzes!inner(topic)
          `)
          .eq('id', numericSessionId)
          .in('class_id', allClassIds)
          .single();

        if (!classError && classSession) {
          debugLog.log('✅ Sessão encontrada em class_quiz_sessions:', classSession.id);
          return { data: classSession, error: null };
        } else {
          debugLog.log('❌ Não encontrada em class_quiz_sessions:', classError?.message);
          debugLog.log('🔍 Detalhes do erro class:', {
            code: classError?.code,
            message: classError?.message,
            details: classError?.details,
            hint: classError?.hint
          });
        }
      }

      // SEGUNDO: Tentar buscar em quiz_sessions (sessões individuais)
      debugLog.log('🔍 Buscando em quiz_sessions');
      
      // Primeiro, verificar se a sessão existe (sem filtro de student_id)
      const { data: sessionExists, error: existsError } = await supabase
        .from('quiz_sessions')
        .select('id, student_id')
        .eq('id', numericSessionId)
        .single();

      if (existsError) {
        debugLog.log('❌ Sessão não existe em quiz_sessions:', existsError?.message);
      } else if (sessionExists) {
        debugLog.log('🔍 Sessão existe, verificando permissão:', {
          sessionId: sessionExists.id,
          sessionStudentId: sessionExists.student_id,
          currentUserId: user.user.id
        });
        
        // Verificar se o usuário tem permissão
        if (sessionExists.student_id === user.user.id) {
          // Usuário é o dono da sessão
          debugLog.log('✅ Usuário é o dono da sessão');
        } else {
          // Verificar se o usuário é professor de alguma turma do aluno
          const { data: studentClasses, error: studentClassesError } = await supabase
            .from('class_members')
            .select(`
              class_id,
              classes!inner(id, name, teacher_id)
            `)
            .eq('student_id', sessionExists.student_id);

          if (studentClassesError) {
            debugLog.log('❌ Erro ao buscar turmas do aluno:', studentClassesError);
          }

          const studentClassIds = studentClasses?.map(sc => sc.class_id) || [];
          const hasPermission = allClassIds.some(classId => studentClassIds.includes(classId));
          
          if (!hasPermission) {
            debugLog.log('❌ Usuário não tem permissão para acessar esta sessão');
            return { data: null, error: { message: 'Sessão não encontrada ou sem permissão para acesso' } };
          } else {
            debugLog.log('✅ Usuário tem permissão como professor da turma');
          }
        }

        // Buscar dados completos da sessão
        const { data: session, error } = await supabase
          .from('quiz_sessions')
          .select('*')
          .eq('id', numericSessionId)
          .single();

        if (!error && session) {
          debugLog.log('✅ Sessão encontrada em quiz_sessions:', session.id);
          return { data: session, error: null };
        } else {
          debugLog.log('❌ Erro ao buscar dados completos:', error?.message);
        }
      }

      // Se não encontrou em nenhuma tabela
      return { data: null, error: { message: 'Sessão não encontrada ou sem permissão para acesso' } };
    } catch (error) {
      console.error('Erro ao buscar detalhes da sessão:', error);
      return { data: null, error };
    }
  }

  // Buscar estatísticas resumidas de um quiz
  static async getQuizStatistics(quizId: number) {
    try {
      const { data: sessions, error } = await this.getQuizResults(quizId);

      if (error || !sessions) {
        return {
          totalAttempts: 0,
          averageScore: 0,
          highestScore: 0,
          lowestScore: 0,
          completionRate: 0,
          studentsParticipated: 0
        };
      }

      if (sessions.length === 0) {
        return {
          totalAttempts: 0,
          averageScore: 0,
          highestScore: 0,
          lowestScore: 0,
          completionRate: 0, // 0% se não há tentativas
          studentsParticipated: 0
        };
      }

      const scores = sessions.map(s => s.score);
      const totalAttempts = sessions.length;
      const averageScore = scores.reduce((a, b) => a + b, 0) / totalAttempts;
      const highestScore = Math.max(...scores);
      const lowestScore = Math.min(...scores);
      const studentsParticipated = new Set(sessions.map(s => s.student_id)).size;

      // Taxa de conclusão baseada no número de estudantes que completaram vs tentaram
      const completedSessions = sessions.filter(s => s.end_time).length;
      const completionRate = (completedSessions / totalAttempts) * 100;

      return {
        totalAttempts,
        averageScore: Math.round(averageScore * 100) / 100,
        highestScore,
        lowestScore,
        completionRate: Math.round(completionRate * 100) / 100,
        studentsParticipated
      };
    } catch (error) {
      console.error('Erro ao calcular estatísticas do quiz:', error);
      return {
        totalAttempts: 0,
        averageScore: 0,
        highestScore: 0,
        lowestScore: 0,
        completionRate: 0,
        studentsParticipated: 0
      };
    }
  }

  // Buscar sessões recentes para o professor
  static async getRecentSessions(limit: number = 50) {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      console.warn('Usuário não autenticado, retornando dados vazios');
      return { data: [], error: null };
    }

    // Buscar turmas do professor
    const { data: teacherClasses, error: classesError } = await supabase
      .from('classes')
      .select('id')
      .eq('teacher_id', user.user.id);

    if (classesError) {
      console.error('Erro ao buscar turmas do professor:', classesError);
      return { data: null, error: classesError };
    }

    if (!teacherClasses || teacherClasses.length === 0) {
      return { data: [], error: null };
    }

    const classIds = teacherClasses.map(c => c.id);

    const { data, error } = await supabase
      .from('class_quiz_sessions')
      .select(`
        *,
        classes!inner(
          id,
          name,
          teacher_id
        )
      `)
      .in('class_id', classIds)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) {
      console.error('Erro ao buscar sessões:', error);
    }
    
    return { data, error };
  }

  // Método auxiliar para gerar código da turma
  private static generateClassCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  // ===== CONFIGURAÇÕES DE LIMITE DE QUESTÕES =====

  // Verificar se deve gerar novas questões para um tópico
  static async shouldGenerateNewQuestions(topic: string, difficulty?: string): Promise<boolean> {
    try {
      const { data, error } = await supabase.rpc('should_generate_new_questions', {
        p_topic: topic,
        p_difficulty: difficulty || null
      });

      if (error) {
        console.warn('Erro ao verificar limite de questões:', error);
        // Em caso de erro, sempre gerar novas questões
        return true;
      }

      return data || true;
    } catch (error) {
      console.warn('Erro ao verificar limite de questões:', error);
      return true;
    }
  }

  // Obter configurações atuais de limite de questões
  static async getQuestionLimits(): Promise<{ data: any; error: any }> {
    try {
      const { data, error } = await supabase.rpc('get_question_limits');

      if (error) {
        console.error('Erro ao buscar configurações de limite:', error);
        return { data: null, error };
      }

      return { data, error: null };
    } catch (error) {
      console.error('Erro ao buscar configurações de limite:', error);
      return { data: null, error };
    }
  }

  // Atualizar configurações de limite de questões
  static async updateQuestionLimits(config: {
    enabled: boolean;
    reuse_existing: boolean;
    default_limit: number;
    topic_limits?: Record<string, number>;
  }): Promise<{ data: boolean; error: any }> {
    try {
      const { data, error } = await supabase.rpc('update_question_limits', {
        p_config: config
      });

      if (error) {
        console.error('Erro ao atualizar configurações de limite:', error);
        return { data: false, error };
      }

      return { data: data || false, error: null };
    } catch (error) {
      console.error('Erro ao atualizar configurações de limite:', error);
      return { data: false, error };
    }
  }

  // Contar questões existentes para um tópico
  static async countQuestionsForTopic(topic: string, difficulty?: string): Promise<{ data: number; error: any }> {
    try {
      let query = supabase
        .from('question_bank')
        .select('id', { count: 'exact' })
        .eq('topic', topic);

      if (difficulty) {
        query = query.eq('difficulty', difficulty);
      }

      const { count, error } = await query;

      if (error) {
        console.error('Erro ao contar questões do tópico:', error);
        return { data: 0, error };
      }

      return { data: count || 0, error: null };
    } catch (error) {
      console.error('Erro ao contar questões do tópico:', error);
      return { data: 0, error };
    }
  }
}
