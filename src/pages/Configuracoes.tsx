import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { QuestionLimitsConfig } from '@/components/QuestionLimitsConfig';
import { useToast } from '@/hooks/use-toast';
import { SupabaseService } from '@/services/supabase';
import { Settings, Database, BarChart3, Users } from 'lucide-react';

export const Configuracoes = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      setLoading(true);
      const currentUser = await SupabaseService.getCurrentUser();
      if (!currentUser) {
        toast({
          title: "Erro",
          description: "Usuário não encontrado.",
          variant: "destructive"
        });
        return;
      }
      setUser(currentUser);
    } catch (error) {
      console.error('Erro ao carregar usuário:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar dados do usuário.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <Settings className="h-12 w-12 animate-spin mx-auto mb-4 text-blue-600" />
          <p>Carregando configurações...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <Settings className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <h2 className="text-xl font-semibold mb-2">Acesso Negado</h2>
          <p className="text-gray-600">Você precisa estar logado para acessar as configurações.</p>
        </div>
      </div>
    );
  }

  // Verificar se é professor (apenas professores podem acessar configurações)
  const isTeacher = user.user_metadata?.role === 'teacher';
  
  if (!isTeacher) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <Settings className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <h2 className="text-xl font-semibold mb-2">Acesso Restrito</h2>
          <p className="text-gray-600">Apenas professores podem acessar as configurações do sistema.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="h-8 w-8 text-blue-600" />
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Configurações do Sistema</h1>
          <p className="text-gray-600 mt-1">
            Gerencie as configurações do AdaptiQuiz Mate
          </p>
        </div>
      </div>

      <Tabs defaultValue="question-limits" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="question-limits" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Limites de Questões
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Usuários
          </TabsTrigger>
        </TabsList>

        <TabsContent value="question-limits">
          <QuestionLimitsConfig user={user} />
        </TabsContent>

        <TabsContent value="analytics">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Analytics do Sistema</h2>
            <p className="text-gray-600">
              Em desenvolvimento - Em breve você poderá visualizar estatísticas detalhadas do sistema.
            </p>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Gerenciamento de Usuários</h2>
            <p className="text-gray-600">
              Em desenvolvimento - Em breve você poderá gerenciar usuários do sistema.
            </p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
