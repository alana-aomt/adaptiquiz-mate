import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  Database, 
  Key, 
  ExternalLink, 
  Copy, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export const ConfigurationInstructions = () => {
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full">
            <Settings className="h-8 w-8 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Configuração do AdaptiQuiz Mate
          </h1>
          <p className="text-gray-600">
            Configure o banco de dados e a API da OpenAI para usar o sistema
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Supabase Setup */}
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <Database className="h-6 w-6 text-green-600 mr-3" />
              <h2 className="text-xl font-semibold">1. Configurar Supabase</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <Badge variant="outline" className="mt-1">1</Badge>
                <div>
                  <p className="font-medium">Criar projeto no Supabase</p>
                  <p className="text-sm text-gray-600">
                    Acesse <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                      supabase.com <ExternalLink className="inline h-3 w-3" />
                    </a> e crie um novo projeto
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Badge variant="outline" className="mt-1">2</Badge>
                <div>
                  <p className="font-medium">Configurar banco de dados</p>
                  <p className="text-sm text-gray-600">
                    Execute o script SQL do arquivo <code className="bg-gray-100 px-1 rounded">database/supabase-schema.sql</code>
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Badge variant="outline" className="mt-1">3</Badge>
                <div>
                  <p className="font-medium">Obter chaves de API</p>
                  <p className="text-sm text-gray-600">
                    Vá em Settings → API e copie a URL e chave anon
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* OpenAI Setup */}
          <Card className="p-6">
            <div className="flex items-center mb-4">
              <Key className="h-6 w-6 text-purple-600 mr-3" />
              <h2 className="text-xl font-semibold">2. Configurar OpenAI</h2>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <Badge variant="outline" className="mt-1">1</Badge>
                <div>
                  <p className="font-medium">Criar conta na OpenAI</p>
                  <p className="text-sm text-gray-600">
                    Acesse <a href="https://platform.openai.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                      platform.openai.com <ExternalLink className="inline h-3 w-3" />
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Badge variant="outline" className="mt-1">2</Badge>
                <div>
                  <p className="font-medium">Gerar chave de API</p>
                  <p className="text-sm text-gray-600">
                    Vá em API Keys e crie uma nova chave
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Environment Variables */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">3. Configurar Variáveis de Ambiente</h2>
          
          <div className="bg-gray-900 rounded-lg p-4 text-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-300">Arquivo: .env</span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyToClipboard(`# OpenAI API Key
VITE_OPENAI_API_KEY=sk-proj-your_openai_api_key_here

# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here`)}
                className="text-xs"
              >
                <Copy className="h-3 w-3 mr-1" />
                Copiar
              </Button>
            </div>
            <pre className="text-green-400">
{`# OpenAI API Key
VITE_OPENAI_API_KEY=sk-proj-your_openai_api_key_here

# Supabase Configuration  
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here`}
            </pre>
          </div>
        </Card>

        {/* Troubleshooting */}
        <Card className="p-6">
          <div className="flex items-center mb-4">
            <AlertCircle className="h-6 w-6 text-yellow-600 mr-3" />
            <h2 className="text-xl font-semibold">Solução de Problemas</h2>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium">Erro: "Configuração do Supabase não encontrada"</p>
                <p className="text-sm text-gray-600">
                  Verifique se o arquivo .env existe e contém as variáveis corretas
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium">Dashboard não carrega</p>
                <p className="text-sm text-gray-600">
                  Certifique-se de que as tabelas foram criadas no Supabase
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
              <div>
                <p className="font-medium">Erro de permissão</p>
                <p className="text-sm text-gray-600">
                  Verifique se as políticas RLS estão configuradas corretamente
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Next Steps */}
        <Card className="p-6 bg-blue-50 border-blue-200">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              Próximos Passos
            </h3>
            <p className="text-blue-700 mb-4">
              Após configurar as variáveis de ambiente, reinicie o servidor de desenvolvimento
            </p>
            <div className="bg-blue-900 rounded-lg p-3 text-white text-sm font-mono">
              npm run dev
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
