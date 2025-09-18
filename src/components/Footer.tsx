import React from 'react';
import { Heart, Mail } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo e Descrição */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">AQ</span>
              </div>
              <span className="text-xl font-bold text-gray-900">AdaptiQuiz</span>
            </div>
            <p className="text-gray-600 text-sm leading-relaxed">
              Sistema inteligente de quizzes adaptativos que se ajusta ao nível de cada aluno, 
              proporcionando uma experiência de aprendizado personalizada e eficaz.
            </p>
            <div className="flex items-center space-x-1 text-sm text-gray-500">
              <span>Feito com</span>
              <Heart className="w-4 h-4 text-red-500 fill-current" />
              <span>para educação</span>
            </div>
          </div>

          {/* Links Rápidos */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">
              Links Rápidos
            </h3>
            <ul className="space-y-2">
              <li>
                <a 
                  href="/" 
                  className="text-gray-600 hover:text-gray-900 text-sm transition-colors duration-200"
                >
                  Dashboard
                </a>
              </li>
              <li>
                <a 
                  href="/help" 
                  className="text-gray-600 hover:text-gray-900 text-sm transition-colors duration-200"
                >
                  Ajuda
                </a>
              </li>
              <li>
                <a 
                  href="/privacy" 
                  className="text-gray-600 hover:text-gray-900 text-sm transition-colors duration-200"
                >
                  Privacidade
                </a>
              </li>
              <li>
                <a 
                  href="/terms" 
                  className="text-gray-600 hover:text-gray-900 text-sm transition-colors duration-200"
                >
                  Termos de Uso
                </a>
              </li>
            </ul>
          </div>

          {/* Contato e Links Externos */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">
              Contato
            </h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">alana.oliveira@ufma.br</span>
              </div>
            </div>
          </div>
        </div>

        {/* Linha de Separação e Copyright */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
            <div className="text-sm text-gray-500">
              © {new Date().getFullYear()} AdaptiQuiz. Todos os direitos reservados.
            </div>
            <div className="flex items-center space-x-6 text-sm text-gray-500">
              <a 
                href="/privacy" 
                className="hover:text-gray-900 transition-colors duration-200"
              >
                Política de Privacidade
              </a>
              <a 
                href="/terms" 
                className="hover:text-gray-900 transition-colors duration-200"
              >
                Termos de Uso
              </a>
              <a 
                href="/help" 
                className="hover:text-gray-900 transition-colors duration-200"
              >
                Ajuda
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
