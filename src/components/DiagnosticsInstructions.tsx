import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Activity, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  Network, 
  Component,
  Info,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

export const DiagnosticsInstructions: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Sistema de Diagnóstico de Troca de Abas
          </CardTitle>
          <CardDescription>
            Ferramenta para investigar problemas de recarregamento ao trocar abas no Chrome
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* O que o sistema monitora */}
          <div>
            <h3 className="text-lg font-semibold mb-3">O que está sendo monitorado:</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <RefreshCw className="h-5 w-5 text-red-500" />
                  <div>
                    <div className="font-medium">Reloads da Página</div>
                    <div className="text-sm text-muted-foreground">
                      Contagem de quantas vezes a página recarregou completamente
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <Eye className="h-5 w-5 text-blue-500" />
                  <div>
                    <div className="font-medium">Visibilidade da Aba</div>
                    <div className="text-sm text-muted-foreground">
                      Quando você troca de aba e volta (visibilitychange)
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <Component className="h-5 w-5 text-green-500" />
                  <div>
                    <div className="font-medium">Estado dos Componentes</div>
                    <div className="text-sm text-muted-foreground">
                      Se React, Router e outros componentes continuam ativos
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 border rounded-lg">
                  <Network className="h-5 w-5 text-purple-500" />
                  <div>
                    <div className="font-medium">Requisições de Rede</div>
                    <div className="text-sm text-muted-foreground">
                      Se novas requisições são feitas ao voltar para a aba
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Como testar */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Como testar:</h3>
            <div className="space-y-3">
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>1.</strong> Deixe a aplicação aberta nesta aba
                </AlertDescription>
              </Alert>
              
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>2.</strong> Abra outras abas e navegue por alguns minutos
                </AlertDescription>
              </Alert>
              
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>3.</strong> Volte para esta aba e observe o painel de diagnóstico no canto inferior direito
                </AlertDescription>
              </Alert>
              
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>4.</strong> Repita o processo várias vezes para coletar dados
                </AlertDescription>
              </Alert>
            </div>
          </div>

          {/* Como interpretar os resultados */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Como interpretar os resultados:</h3>
            <div className="grid md:grid-cols-2 gap-4">
              
              <div className="space-y-3">
                <h4 className="font-medium text-green-600 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Comportamento Normal
                </h4>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">Reloads: 1-2</Badge>
                    <span>Apenas reload inicial</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-blue-50">Visibilidade</Badge>
                    <span>Eventos normais de hidden/visible</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-green-50">Componentes</Badge>
                    <span>Todos com ✓ (check verde)</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-purple-50">Rede</Badge>
                    <span>Poucas requisições ao voltar</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium text-red-600 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Problemas Detectados
                </h4>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive">Reloads: 3+</Badge>
                    <span>Muitos reloads = problema!</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-red-50">Componentes</Badge>
                    <span>Com ⚠️ (alerta vermelho)</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge variant="default">Rede</Badge>
                    <span>Muitas requisições = app recarregou</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Tempo oculta</Badge>
                    <span>Muito tempo = Chrome descarregou</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Possíveis soluções */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Possíveis soluções baseadas no diagnóstico:</h3>
            <div className="space-y-2 text-sm">
              <div className="p-3 border-l-4 border-red-500 bg-red-50">
                <strong>Se detectar muitos reloads:</strong> Problema no código React (useEffect infinito, re-renderizações)
              </div>
              
              <div className="p-3 border-l-4 border-orange-500 bg-orange-50">
                <strong>Se componentes ficam inativos:</strong> Chrome está descarregando a aba por falta de memória
              </div>
              
              <div className="p-3 border-l-4 border-blue-500 bg-blue-50">
                <strong>Se muitas requisições de rede:</strong> App está reinicializando, precisamos de persistência
              </div>
              
              <div className="p-3 border-l-4 border-green-500 bg-green-50">
                <strong>Se tudo normal:</strong> Problema pode ser percepção ou cache local
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};