import React from 'react';
import { Card } from '@/components/ui/card';
import { Shield, Eye, Lock, Database, User, Mail } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Shield className="h-8 w-8 text-blue-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Política de Privacidade</h1>
          </div>
          <p className="text-lg text-gray-600">
            AdaptiQuiz - Sistema de Quizzes Adaptativos
          </p>
        </div>

        <Card className="p-8 shadow-lg">
          <div className="prose prose-lg max-w-none">
            <div className="mb-8 p-6 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <h2 className="text-xl font-semibold text-blue-900 mb-2">Responsável Técnica</h2>
              <p className="text-blue-800">
                <strong>Profa. Dra. Alana de Araujo Oliveira Meireles Teixeira</strong><br />
                Universidade Federal do Maranhão (UFMA)
              </p>
            </div>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
                <Eye className="h-6 w-6 mr-2 text-blue-600" />
                1. Informações que Coletamos
              </h2>
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-2">Dados Pessoais</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    <li>Nome completo</li>
                    <li>Endereço de email</li>
                    <li>Função (professor ou aluno)</li>
                    <li>Informações de perfil acadêmico</li>
                  </ul>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="font-semibold text-gray-900 mb-2">Dados de Uso</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    <li>Respostas dos quizzes</li>
                    <li>Tempo gasto em cada questão</li>
                    <li>Nível de dificuldade preferido</li>
                    <li>Progresso de aprendizado</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
                <Lock className="h-6 w-6 mr-2 text-blue-600" />
                2. Como Utilizamos suas Informações
              </h2>
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                  <h3 className="font-semibold text-green-900 mb-2">Finalidades Educacionais</h3>
                  <ul className="list-disc list-inside text-green-800 space-y-1">
                    <li>Personalizar o conteúdo dos quizzes</li>
                    <li>Ajustar a dificuldade das questões</li>
                    <li>Gerar relatórios de progresso</li>
                    <li>Melhorar a experiência de aprendizado</li>
                  </ul>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                  <h3 className="font-semibold text-blue-900 mb-2">Finalidades Acadêmicas</h3>
                  <ul className="list-disc list-inside text-blue-800 space-y-1">
                    <li>Pesquisa em educação adaptativa</li>
                    <li>Análise de padrões de aprendizado</li>
                    <li>Desenvolvimento de algoritmos educacionais</li>
                    <li>Publicações científicas (dados anonimizados)</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
                <Database className="h-6 w-6 mr-2 text-blue-600" />
                3. Compartilhamento de Dados
              </h2>
              <div className="p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                <p className="text-yellow-800 mb-2">
                  <strong>Seus dados NÃO são compartilhados com terceiros</strong>
                </p>
                <ul className="list-disc list-inside text-yellow-800 space-y-1">
                  <li>Dados são armazenados exclusivamente na UFMA</li>
                  <li>Não vendemos ou comercializamos informações pessoais</li>
                  <li>Dados de pesquisa são sempre anonimizados</li>
                  <li>Acesso restrito à equipe de desenvolvimento</li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
                <User className="h-6 w-6 mr-2 text-blue-600" />
                4. Seus Direitos
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h3 className="font-semibold text-purple-900 mb-2">Acesso e Correção</h3>
                  <ul className="list-disc list-inside text-purple-800 space-y-1 text-sm">
                    <li>Visualizar seus dados pessoais</li>
                    <li>Corrigir informações incorretas</li>
                    <li>Atualizar seu perfil</li>
                  </ul>
                </div>
                <div className="p-4 bg-red-50 rounded-lg">
                  <h3 className="font-semibold text-red-900 mb-2">Exclusão</h3>
                  <ul className="list-disc list-inside text-red-800 space-y-1 text-sm">
                    <li>Solicitar exclusão de dados</li>
                    <li>Remover conta do sistema</li>
                    <li>Anonimizar dados de pesquisa</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Segurança dos Dados</h2>
              <div className="p-4 bg-gray-50 rounded-lg">
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>Criptografia de dados em trânsito e em repouso</li>
                  <li>Servidores seguros da UFMA</li>
                  <li>Backup regular dos dados</li>
                  <li>Controle de acesso baseado em funções</li>
                  <li>Monitoramento de segurança 24/7</li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Contato</h2>
              <div className="p-6 bg-blue-50 rounded-lg">
                <div className="flex items-center mb-4">
                  <Mail className="h-5 w-5 text-blue-600 mr-2" />
                  <span className="font-semibold text-blue-900">Para questões sobre privacidade:</span>
                </div>
                <p className="text-blue-800">
                  <strong>Profa. Dra. Alana de Araujo Oliveira Meireles Teixeira</strong><br />
                  Universidade Federal do Maranhão (UFMA)<br />
                  Email: alana.oliveira@ufma.br
                </p>
              </div>
            </section>

            <div className="mt-8 p-4 bg-gray-100 rounded-lg text-center">
              <p className="text-gray-600 text-sm">
                <strong>Última atualização:</strong> {new Date().toLocaleDateString('pt-BR')}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
