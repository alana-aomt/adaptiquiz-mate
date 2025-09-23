import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { SupabaseService } from '@/services/supabase';
import { Settings, Save, RefreshCw, Database, Plus, Trash2 } from 'lucide-react';

interface QuestionLimitsConfigProps {
  user: any;
}

interface QuestionLimitsConfig {
  enabled: boolean;
  reuse_existing: boolean;
  default_limit: number;
  topic_limits: Record<string, number>;
}

export const QuestionLimitsConfig: React.FC<QuestionLimitsConfigProps> = ({ user }) => {
  const [config, setConfig] = useState<QuestionLimitsConfig>({
    enabled: true,
    reuse_existing: false,
    default_limit: 50,
    topic_limits: {}
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newTopic, setNewTopic] = useState('');
  const [newTopicLimit, setNewTopicLimit] = useState(50);
  const [topicCounts, setTopicCounts] = useState<Record<string, number>>({});
  const { toast } = useToast();

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      setLoading(true);
      
      // Carregar configurações
      const { data: configData, error: configError } = await SupabaseService.getQuestionLimits();
      
      if (configError) {
        console.error('Erro ao carregar configurações:', configError);
        toast({
          title: "Erro",
          description: "Não foi possível carregar as configurações.",
          variant: "destructive"
        });
        return;
      }

      if (configData) {
        setConfig(configData);
      }

      // Carregar contagens de questões por tópico
      await loadTopicCounts();
      
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
      toast({
        title: "Erro",
        description: "Erro ao carregar configurações.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const loadTopicCounts = async () => {
    try {
      // Buscar todos os tópicos únicos
      const { data: topicsData } = await SupabaseService.getQuestionBank({ limit: 1000 });
      const topics = [...new Set(topicsData?.questions?.map((q: any) => q.topic) || [])];
      
      // Contar questões para cada tópico
      const counts: Record<string, number> = {};
      for (const topic of topics) {
        const { data: count } = await SupabaseService.countQuestionsForTopic(topic);
        counts[topic] = count || 0;
      }
      
      setTopicCounts(counts);
    } catch (error) {
      console.error('Erro ao carregar contagens:', error);
    }
  };

  const saveConfig = async () => {
    try {
      setSaving(true);
      
      const { data, error } = await SupabaseService.updateQuestionLimits(config);
      
      if (error) {
        throw new Error(error.message || 'Erro ao salvar configurações');
      }

      toast({
        title: "Configurações salvas!",
        description: "As configurações de limite de questões foram atualizadas com sucesso."
      });
      
    } catch (error: any) {
      console.error('Erro ao salvar configurações:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao salvar configurações.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const addTopicLimit = () => {
    if (!newTopic.trim() || newTopicLimit <= 0) return;
    
    setConfig(prev => ({
      ...prev,
      topic_limits: {
        ...prev.topic_limits,
        [newTopic.trim()]: newTopicLimit
      }
    }));
    
    setNewTopic('');
    setNewTopicLimit(50);
  };

  const removeTopicLimit = (topic: string) => {
    setConfig(prev => {
      const newLimits = { ...prev.topic_limits };
      delete newLimits[topic];
      return {
        ...prev,
        topic_limits: newLimits
      };
    });
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center">
          <RefreshCw className="h-6 w-6 animate-spin mr-2" />
          <span>Carregando configurações...</span>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-6">
          <Settings className="h-5 w-5" />
          <h2 className="text-xl font-semibold">Configurações de Limite de Questões</h2>
        </div>

        <div className="space-y-6">
          {/* Configurações Gerais */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Configurações Gerais</h3>
            
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="enabled">Sistema de Limites Habilitado</Label>
                <p className="text-sm text-gray-600">
                  Quando habilitado, o sistema verifica limites antes de gerar novas questões
                </p>
              </div>
              <Switch
                id="enabled"
                checked={config.enabled}
                onCheckedChange={(checked) => setConfig(prev => ({ ...prev, enabled: checked }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="reuse_existing">Reutilizar Questões Existentes</Label>
                <p className="text-sm text-gray-600">
                  Quando habilitado, busca questões do banco antes de gerar novas
                </p>
              </div>
              <Switch
                id="reuse_existing"
                checked={config.reuse_existing}
                onCheckedChange={(checked) => setConfig(prev => ({ ...prev, reuse_existing: checked }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="default_limit">Limite Padrão de Questões</Label>
              <Input
                id="default_limit"
                type="number"
                min="1"
                max="1000"
                value={config.default_limit}
                onChange={(e) => setConfig(prev => ({ 
                  ...prev, 
                  default_limit: parseInt(e.target.value) || 50 
                }))}
                className="w-32"
              />
              <p className="text-sm text-gray-600">
                Número máximo de questões por tópico (padrão)
              </p>
            </div>
          </div>

          {/* Limites por Tópico */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Limites por Tópico</h3>
            
            <div className="flex gap-2">
              <Input
                placeholder="Nome do tópico"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                className="flex-1"
              />
              <Input
                type="number"
                min="1"
                max="1000"
                value={newTopicLimit}
                onChange={(e) => setNewTopicLimit(parseInt(e.target.value) || 50)}
                className="w-24"
              />
              <Button onClick={addTopicLimit} disabled={!newTopic.trim()}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {Object.keys(config.topic_limits).length > 0 && (
              <div className="space-y-2">
                {Object.entries(config.topic_limits).map(([topic, limit]) => (
                  <div key={topic} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="font-medium">{topic}</span>
                      <Badge variant="outline">{limit} questões</Badge>
                      {topicCounts[topic] !== undefined && (
                        <Badge variant="secondary">
                          {topicCounts[topic]} no banco
                        </Badge>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeTopicLimit(topic)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Resumo das Configurações */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Resumo</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Database className="h-4 w-4 text-blue-600" />
                  <span className="font-medium">Total de Questões</span>
                </div>
                <p className="text-2xl font-bold text-blue-600">
                  {Object.values(topicCounts).reduce((sum, count) => sum + count, 0)}
                </p>
              </div>
              
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Settings className="h-4 w-4 text-green-600" />
                  <span className="font-medium">Tópicos Configurados</span>
                </div>
                <p className="text-2xl font-bold text-green-600">
                  {Object.keys(config.topic_limits).length}
                </p>
              </div>
              
              <div className="p-4 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <RefreshCw className="h-4 w-4 text-purple-600" />
                  <span className="font-medium">Status</span>
                </div>
                <p className="text-sm font-medium text-purple-600">
                  {config.enabled ? 'Ativo' : 'Inativo'}
                </p>
              </div>
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex gap-3">
            <Button onClick={saveConfig} disabled={saving}>
              {saving ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Salvar Configurações
            </Button>
            
            <Button variant="outline" onClick={loadConfig}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Recarregar
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
