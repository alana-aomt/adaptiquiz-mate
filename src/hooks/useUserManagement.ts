import { useState, useEffect, useCallback } from 'react';
import { SupabaseService } from '@/services/supabase';

interface User {
  id: string;
  email: string;
  role: 'student' | 'teacher';
  created_at: string;
}

// Estado global para os usuários
let globalUsers: User[] = [];
let globalHasLoaded = false;
let globalLoading = false;

export const useUserManagement = () => {
  const [users, setUsers] = useState<User[]>(globalUsers);
  const [loading, setLoading] = useState(globalLoading);
  const [hasLoaded, setHasLoaded] = useState(globalHasLoaded);

  const loadUsers = useCallback(async () => {
    if (globalHasLoaded || globalLoading) return;
    
    try {
      globalLoading = true;
      setLoading(true);
      
      const { data, error } = await SupabaseService.getAllUsers();
      
      if (error) {
        console.error('Erro ao carregar usuários:', error);
        return;
      }

      globalUsers = data || [];
      globalHasLoaded = true;
      globalLoading = false;

      setUsers(globalUsers);
      setHasLoaded(true);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      globalLoading = false;
      setLoading(false);
    }
  }, []);

  const promoteToTeacher = useCallback(async (userId: string) => {
    try {
      const { error } = await SupabaseService.promoteToTeacher(userId);
      if (error) {
        console.error('Erro ao promover usuário:', error);
        return false;
      }
      
      // Atualizar estado local
      const updatedUsers = globalUsers.map(user => 
        user.id === userId ? { ...user, role: 'teacher' as const } : user
      );
      globalUsers = updatedUsers;
      setUsers(updatedUsers);
      
      return true;
    } catch (error) {
      console.error('Erro ao promover usuário:', error);
      return false;
    }
  }, []);

  useEffect(() => {
    if (!globalHasLoaded && !globalLoading) {
      loadUsers();
    } else if (globalHasLoaded) {
      setUsers(globalUsers);
      setHasLoaded(true);
      setLoading(false);
    }
  }, [loadUsers]);

  return {
    users,
    loading,
    hasLoaded,
    loadUsers,
    promoteToTeacher
  };
};
