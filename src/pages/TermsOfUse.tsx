import React from 'react';
import { Card } from '@/components/ui/card';
import { FileText, Users, BookOpen, Shield, AlertTriangle, CheckCircle } from 'lucide-react';

export default function TermsOfUse() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <FileText className="h-8 w-8 text-blue-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Termos de Uso</h1>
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
                <BookOpen className="h-6 w-6 mr-2 text-blue-600" />
                1. Aceitação dos Termos
              </h2>
              <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                <p className="text-green-800">
                  Ao utilizar o AdaptiQuiz, você concorda com estes termos de uso. 
                  Se não concordar com qualquer parte destes termos, não deve usar o sistema.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
                <Users className="h-6 w-6 mr-2 text-blue-600" />
                2. Usuários e Responsabilidades
              </h2>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">Professores</h3>
                  <ul className="list-disc list-inside text-blue-800 space-y-1">
                    <li>Criar e gerenciar turmas de forma responsável</li>
                    <li>Configurar quizzes com conteúdo apropriado</li>
                    <li>Respeitar a privacidade dos alunos</li>
                    <li>Usar o sistema exclusivamente para fins educacionais</li>
                  </ul>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <h3 className="font-semibold text-green-900 mb-2">Alunos</h3>
                  <ul className="list-disc list-inside text-green-800 space-y-1">
                    <li>Participar dos quizzes de forma honesta</li>
                    <li>Não compartilhar respostas com outros alunos</li>
                    <li>Respeitar o ambiente de aprendizado</li>
                    <li>Manter a confidencialidade de códigos de turma</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center">
                <Shield className="h-6 w-6 mr-2 text-blue-600" />
                3. Uso Adequado do Sistema
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                  <h3 className="font-semibold text-green-900 mb-2 flex items-center">
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Permitido
                  </h3>
                  <ul className="list-disc list-inside text-green-800 space-y-1 text-sm">
                    <li>Uso educacional e acadêmico</li>
                    <li>Pesquisa em educação</li>
                    <li>Desenvolvimento de habilidades</li>
                    <li>Colaboração entre professores</li>
                  </ul>
                </div>
                <div className="p-4 bg-red-50 rounded-lg border-l-4 border-red-500">
                  <h3 className="font-semibold text-red-900 mb-2 flex items-center">
                    <AlertTriangle className="h-4 w-4 mr-1" />
                    Proibido
                  </h3>
                  <ul className="list-disc list-inside text-red-800 space-y-1 text-sm">
                    <li>Uso comercial sem autorização</li>
                    <li>Violar direitos autorais</li>
                    <li>Compartilhar credenciais</li>
                    <li>Interferir no funcionamento do sistema</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Propriedade Intelectual</h2>
              <div className="p-4 bg-gray-50 rounded-lg">
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>O sistema AdaptiQuiz é propriedade da UFMA</li>
                  <li>Conteúdo dos quizzes pertence aos respectivos criadores</li>
                  <li>Dados de pesquisa são protegidos por propriedade intelectual</li>
                  <li>Algoritmos adaptativos são protegidos por patente</li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Limitações de Responsabilidade</h2>
              <div className="p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                <p className="text-yellow-800 mb-2">
                  <strong>O sistema é fornecido "como está"</strong>
                </p>
                <ul className="list-disc list-inside text-yellow-800 space-y-1">
                  <li>Não garantimos disponibilidade 100% do sistema</li>
                  <li>Não nos responsabilizamos por perda de dados</li>
                  <li>Manutenções podem causar interrupções</li>
                  <li>Resultados dos quizzes são indicativos</li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Modificações dos Termos</h2>
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-blue-800">
                  Reservamo-nos o direito de modificar estes termos a qualquer momento. 
                  Usuários serão notificados sobre mudanças significativas. 
                  O uso continuado do sistema após modificações constitui aceitação dos novos termos.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Resolução de Conflitos</h2>
              <div className="p-4 bg-purple-50 rounded-lg">
                <p className="text-purple-800">
                  Qualquer disputa relacionada ao uso do sistema será resolvida através de:
                </p>
                <ul className="list-disc list-inside text-purple-800 space-y-1 mt-2">
                  <li>Mediação com a equipe responsável</li>
                  <li>Comitê de ética da UFMA</li>
                  <li>Jurisdição do estado do Maranhão</li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Contato</h2>
              <div className="p-6 bg-blue-50 rounded-lg">
                <p className="text-blue-800 mb-2">
                  <strong>Para questões sobre estes termos:</strong>
                </p>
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
