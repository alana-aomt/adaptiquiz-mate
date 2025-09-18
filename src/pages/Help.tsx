import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  HelpCircle, 
  BookOpen, 
  Users, 
  Brain, 
  Settings, 
  Mail, 
  ChevronDown, 
  ChevronUp,
  Play,
  Target,
  BarChart3,
  GraduationCap
} from 'lucide-react';

export default function Help() {
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({});

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const helpSections = [
    {
      id: 'getting-started',
      title: 'Primeiros Passos',
      icon: <Play className="h-5 w-5" />,
      content: (
        <div className="space-y-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">Como Começar</h4>
            <ol className="list-decimal list-inside text-blue-800 space-y-1">
              <li>Faça login com suas credenciais</li>
              <li>Se você é professor, crie uma turma</li>
              <li>Se você é aluno, entre com o código da turma</li>
              <li>Explore o dashboard personalizado</li>
            </ol>
          </div>
        </div>
      )
    },
    {
      id: 'teachers',
      title: 'Para Professores',
      icon: <GraduationCap className="h-5 w-5" />,
      content: (
        <div className="space-y-4">
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-semibold text-green-900 mb-2">Criando Turmas</h4>
            <ul className="list-disc list-inside text-green-800 space-y-1">
              <li>Acesse a aba "Turmas" no dashboard</li>
              <li>Clique em "Nova Turma"</li>
              <li>Preencha nome e descrição</li>
              <li>Compartilhe o código gerado com seus alunos</li>
            </ul>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <h4 className="font-semibold text-purple-900 mb-2">Configurando Quizzes</h4>
            <ul className="list-disc list-inside text-purple-800 space-y-1">
              <li>Vá para a aba "Quizzes"</li>
              <li>Selecione a turma desejada</li>
              <li>Configure tópico, dificuldade e número de questões</li>
              <li>Defina datas de início e fim</li>
              <li>Ative o quiz quando estiver pronto</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'students',
      title: 'Para Alunos',
      icon: <Users className="h-5 w-5" />,
      content: (
        <div className="space-y-4">
          <div className="p-4 bg-yellow-50 rounded-lg">
            <h4 className="font-semibold text-yellow-900 mb-2">Entrando em uma Turma</h4>
            <ul className="list-disc list-inside text-yellow-800 space-y-1">
              <li>Pegue o código da turma com seu professor</li>
              <li>Digite o código no campo "Código da Turma"</li>
              <li>Clique em "Entrar na Turma"</li>
              <li>Aguarde a confirmação do professor</li>
            </ul>
          </div>
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">Fazendo Quizzes</h4>
            <ul className="list-disc list-inside text-blue-800 space-y-1">
              <li>Veja os quizzes disponíveis na sua turma</li>
              <li>Clique em "Iniciar Quiz"</li>
              <li>Leia cada questão com atenção</li>
              <li>Selecione a resposta que considera correta</li>
              <li>O sistema se adapta à sua performance</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'adaptive-system',
      title: 'Sistema Adaptativo',
      icon: <Brain className="h-5 w-5" />,
      content: (
        <div className="space-y-4">
          <div className="p-4 bg-indigo-50 rounded-lg">
            <h4 className="font-semibold text-indigo-900 mb-2">Como Funciona</h4>
            <p className="text-indigo-800 mb-2">
              O AdaptiQuiz usa inteligência artificial para personalizar sua experiência:
            </p>
            <ul className="list-disc list-inside text-indigo-800 space-y-1">
              <li>Analisa suas respostas em tempo real</li>
              <li>Ajusta a dificuldade das próximas questões</li>
              <li>Identifica seus pontos fortes e fracos</li>
              <li>Recomenda tópicos para estudo</li>
            </ul>
          </div>
          <div className="p-4 bg-pink-50 rounded-lg">
            <h4 className="font-semibold text-pink-900 mb-2">Níveis de Dificuldade</h4>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div className="p-2 bg-green-100 rounded text-green-800 text-center">
                <strong>Fácil</strong><br />Conceitos básicos
              </div>
              <div className="p-2 bg-yellow-100 rounded text-yellow-800 text-center">
                <strong>Médio</strong><br />Aplicação prática
              </div>
              <div className="p-2 bg-red-100 rounded text-red-800 text-center">
                <strong>Difícil</strong><br />Análise crítica
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'progress-tracking',
      title: 'Acompanhamento de Progresso',
      icon: <BarChart3 className="h-5 w-5" />,
      content: (
        <div className="space-y-4">
          <div className="p-4 bg-teal-50 rounded-lg">
            <h4 className="font-semibold text-teal-900 mb-2">Métricas Disponíveis</h4>
            <ul className="list-disc list-inside text-teal-800 space-y-1">
              <li>Total de quizzes completados</li>
              <li>Pontuação média</li>
              <li>Progresso semanal</li>
              <li>Tópicos favoritos</li>
              <li>Sequência de estudos (streak)</li>
              <li>Tempo total de aprendizado</li>
            </ul>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg">
            <h4 className="font-semibold text-orange-900 mb-2">Para Professores</h4>
            <ul className="list-disc list-inside text-orange-800 space-y-1">
              <li>Relatórios detalhados por aluno</li>
              <li>Análise de performance da turma</li>
              <li>Identificação de dificuldades comuns</li>
              <li>Histórico completo de sessões</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'troubleshooting',
      title: 'Solução de Problemas',
      icon: <Settings className="h-5 w-5" />,
      content: (
        <div className="space-y-4">
          <div className="p-4 bg-red-50 rounded-lg">
            <h4 className="font-semibold text-red-900 mb-2">Problemas Comuns</h4>
            <div className="space-y-3">
              <div>
                <strong className="text-red-800">Não consigo entrar na turma</strong>
                <p className="text-red-700 text-sm">Verifique se o código está correto e se a turma está ativa</p>
              </div>
              <div>
                <strong className="text-red-800">Quiz não carrega</strong>
                <p className="text-red-700 text-sm">Atualize a página e verifique sua conexão com a internet</p>
              </div>
              <div>
                <strong className="text-red-800">Dados não aparecem</strong>
                <p className="text-red-700 text-sm">Faça logout e login novamente</p>
              </div>
            </div>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <HelpCircle className="h-8 w-8 text-blue-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Central de Ajuda</h1>
          </div>
          <p className="text-lg text-gray-600">
            AdaptiQuiz - Sistema de Quizzes Adaptativos
          </p>
        </div>

        <Card className="p-8 shadow-lg mb-8">
          <div className="text-center">
            <div className="p-6 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <h2 className="text-xl font-semibold text-blue-900 mb-2">Responsável Técnica</h2>
              <p className="text-blue-800">
                <strong>Profa. Dra. Alana de Araujo Oliveira Meireles Teixeira</strong><br />
                Universidade Federal do Maranhão (UFMA)
              </p>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          {helpSections.map((section) => (
            <Card key={section.id} className="shadow-lg">
              <Button
                variant="ghost"
                className="w-full p-6 text-left justify-between"
                onClick={() => toggleSection(section.id)}
              >
                <div className="flex items-center">
                  {section.icon}
                  <span className="ml-3 text-lg font-semibold">{section.title}</span>
                </div>
                {expandedSections[section.id] ? (
                  <ChevronUp className="h-5 w-5" />
                ) : (
                  <ChevronDown className="h-5 w-5" />
                )}
              </Button>
              {expandedSections[section.id] && (
                <div className="px-6 pb-6">
                  {section.content}
                </div>
              )}
            </Card>
          ))}
        </div>

        <Card className="p-8 shadow-lg mt-8">
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Ainda Precisa de Ajuda?</h2>
            <p className="text-gray-600 mb-6">
              Entre em contato conosco para suporte técnico ou dúvidas sobre o sistema.
            </p>
            <div className="flex items-center justify-center">
              <Mail className="h-5 w-5 text-blue-600 mr-2" />
              <span className="text-blue-800 font-semibold">
                alana.oliveira@ufma.br
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
