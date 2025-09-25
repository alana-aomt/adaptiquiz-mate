import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Bot, Settings } from "lucide-react";
import { getAvailableProviders, type AIProvider } from "@/services/aiService";

interface ModelSelectorProps {
  selectedProvider?: AIProvider;
  onProviderChange?: (provider: AIProvider) => void;
  className?: string;
}

export const ModelSelector = ({ selectedProvider, onProviderChange, className }: ModelSelectorProps) => {
  const [availableProviders, setAvailableProviders] = useState<AIProvider[]>([]);
  const [currentProvider, setCurrentProvider] = useState<AIProvider | undefined>(selectedProvider);

  useEffect(() => {
    const providers = getAvailableProviders();
    setAvailableProviders(providers);

    // Se não há provedor selecionado, usar o primeiro disponível
    if (!currentProvider && providers.length > 0) {
      setCurrentProvider(providers[0]);
      onProviderChange?.(providers[0]);
    }
  }, [currentProvider, onProviderChange]);

  const handleProviderChange = (provider: AIProvider) => {
    setCurrentProvider(provider);
    onProviderChange?.(provider);
  };

  const getProviderInfo = (provider: AIProvider) => {
    switch (provider) {
      case 'openai':
        return {
          name: 'OpenAI',
          description: 'GPT - Alta qualidade',
          model: import.meta.env.VITE_OPENAI_MODEL || 'gpt-4o-mini',
          badge: 'Recomendado'
        };
      case 'groq':
        return {
          name: 'GROQ',
          description: 'Rápido e eficiente',
          model: import.meta.env.VITE_MODEL || 'llama-3.1-8b-instant',
          badge: 'Rápido'
        };
      default:
        return {
          name: provider,
          description: 'Modelo de IA',
          model: 'Desconhecido',
          badge: ''
        };
    }
  };

  if (availableProviders.length === 0) {
    return (
      <Card className={`p-4 border-red-200 bg-red-50 ${className}`}>
        <div className="flex items-center gap-3">
          <Settings className="h-5 w-5 text-red-500" />
          <div>
            <h3 className="font-medium text-red-800">Nenhum modelo configurado</h3>
            <p className="text-sm text-red-600 mb-2">
              Configure pelo menos uma chave de API válida no arquivo .env:
            </p>
            <div className="text-xs text-red-600 space-y-1">
              <div>• <strong>GROQ:</strong> VITE_GROQ_API_KEY=gsk_xxx (obtenha em console.groq.com)</div>
              <div>• <strong>OpenAI:</strong> VITE_OPENAI_API_KEY=sk-proj-xxx (obtenha em platform.openai.com)</div>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  if (availableProviders.length === 1) {
    const provider = availableProviders[0];
    const info = getProviderInfo(provider);

    return (
      <Card className={`p-4 ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bot className="h-5 w-5 text-primary" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-medium">{info.name}</h3>
                {info.badge && (
                  <Badge variant="secondary" className="text-xs">
                    {info.badge}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {info.description} • {info.model}
              </p>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className={`p-4 ${className}`}>
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          <h3 className="font-medium">Modelo de IA</h3>
        </div>

        <Select value={currentProvider} onValueChange={handleProviderChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Selecione um modelo" />
          </SelectTrigger>
          <SelectContent>
            {availableProviders.map((provider) => {
              const info = getProviderInfo(provider);
              return (
                <SelectItem key={provider} value={provider}>
                  <div className="flex items-center justify-between w-full">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{info.name}</span>
                        {info.badge && (
                          <Badge variant="secondary" className="text-xs">
                            {info.badge}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {info.description} • {info.model}
                      </p>
                    </div>
                  </div>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>

        {currentProvider && (
          <div className="text-xs text-muted-foreground">
            Usando: {getProviderInfo(currentProvider).name} ({getProviderInfo(currentProvider).model})
          </div>
        )}
      </div>
    </Card>
  );
};