# 📁 Estrutura do Projeto - AdaptiQuiz Mate

Este documento detalha a organização e estrutura dos arquivos do projeto.

## 🗂️ Estrutura de Diretórios

```
adaptiquiz-mate/
├── 📁 public/                     # Arquivos estáticos
│   ├── favicon.ico
│   ├── favicon.svg
│   ├── placeholder.svg
│   └── robots.txt
├── 📁 src/                        # Código fonte principal
│   ├── 📁 components/             # Componentes React
│   │   ├── 📁 ui/                # Componentes de UI reutilizáveis
│   │   ├── 📁 deprecated/        # Componentes legados
│   │   ├── Auth.tsx              # Autenticação
│   │   ├── Layout.tsx            # Layout principal
│   │   ├── Quiz.tsx              # Sistema de quiz
│   │   └── ...                   # Outros componentes
│   ├── 📁 hooks/                 # Custom hooks
│   │   ├── useAuthError.ts       # Hook para erros de auth
│   │   ├── useOfflineDetection.ts # Hook para detecção offline
│   │   └── ...                   # Outros hooks
│   ├── 📁 pages/                 # Páginas da aplicação
│   │   ├── Usuarios.tsx          # Gestão de usuários
│   │   ├── MinhasTurmas.tsx      # Gestão de turmas
│   │   ├── Quizzes.tsx           # Gestão de quizzes
│   │   └── ...                   # Outras páginas
│   ├── 📁 services/              # Serviços e APIs
│   │   ├── supabase.ts           # Cliente Supabase
│   │   ├── aiService.ts          # Serviços de IA
│   │   ├── openai.ts             # Integração OpenAI
│   │   └── groq.ts               # Integração Groq
│   ├── 📁 utils/                 # Utilitários
│   │   ├── debug.ts              # Utilitários de debug
│   │   └── ...                   # Outros utilitários
│   ├── 📁 lib/                   # Bibliotecas e configurações
│   │   └── utils.ts              # Utilitários gerais
│   ├── App.tsx                   # Componente principal
│   ├── App.css                   # Estilos globais
│   ├── main.tsx                  # Ponto de entrada
│   └── index.css                 # Estilos base
├── 📁 database/                  # Scripts de banco
│   ├── 📁 migrations/             # Migrações do banco
│   ├── 📁 schemas/              # Esquemas do banco
│   └── *.sql                    # Scripts SQL
├── 📁 docs/                     # Documentação
│   ├── 📁 setup/               # Guias de configuração
│   ├── 📁 corrections/         # Correções implementadas
│   └── *.md                    # Documentação geral
├── 📁 scripts/                  # Scripts utilitários
│   ├── create-sample-data.js    # Criação de dados de teste
│   ├── debug-*.js              # Scripts de debug
│   └── ...                     # Outros scripts
├── 📁 supabase/                # Configuração Supabase
│   └── 📁 migrations/          # Migrações Supabase
├── 📁 dist/                     # Build de produção
├── 📁 node_modules/            # Dependências
├── 📄 package.json             # Configuração do projeto
├── 📄 vite.config.ts           # Configuração Vite
├── 📄 tailwind.config.ts       # Configuração Tailwind
├── 📄 tsconfig.json             # Configuração TypeScript
├── 📄 vercel.json              # Configuração Vercel
└── 📄 README.md                 # Documentação principal
```

## 🧩 Componentes Principais

### 🔐 Autenticação
- **`Auth.tsx`**: Formulários de login e cadastro
- **`ProtectedRoute.tsx`**: Proteção de rotas
- **`LogoutButton.tsx`**: Botão de logout
- **`AppWithAuth.tsx`**: Wrapper de autenticação

### 🏫 Gestão de Turmas
- **`MinhasTurmas.tsx`**: Listagem e gestão de turmas
- **`ClassDetails.tsx`**: Detalhes de uma turma
- **`UserManagement.tsx`**: Gestão de usuários

### 🧠 Sistema de Quiz
- **`Quiz.tsx`**: Interface principal do quiz
- **`QuizSetup.tsx`**: Configuração de quiz
- **`QuizResults.tsx`**: Resultados do quiz
- **`QuizResultsModal.tsx`**: Modal de resultados

### 📊 Dashboard e Analytics
- **`EnhancedTeacherDashboard.tsx`**: Dashboard do professor
- **`EnhancedStudentDashboard.tsx`**: Dashboard do aluno
- **`SessionHistory.tsx`**: Histórico de sessões
- **`QuizSessionHistory.tsx`**: Histórico de quizzes

### 🗄️ Banco de Questões
- **`QuestionBankViewer.tsx`**: Visualizador do banco
- **`QuestionLimitsConfig.tsx`**: Configuração de limites

### 🎨 UI e Layout
- **`Layout.tsx`**: Layout principal
- **`LayoutWrapper.tsx`**: Wrapper do layout
- **`ConnectivityBanner.tsx`**: Banner de conectividade
- **`Footer.tsx`**: Rodapé da aplicação

## 🔧 Serviços e APIs

### 🗄️ Supabase
- **`supabase.ts`**: Cliente principal do Supabase
- **Funcionalidades**:
  - Autenticação
  - CRUD de dados
  - Real-time subscriptions
  - Row Level Security

### 🤖 IA e Integrações
- **`aiService.ts`**: Serviço principal de IA
- **`openai.ts`**: Integração OpenAI
- **`groq.ts`**: Integração Groq
- **Funcionalidades**:
  - Geração de questões
  - Sistema de fallback
  - Rate limiting

## 🎣 Custom Hooks

### 🔐 Autenticação
- **`useAuthError.ts`**: Tratamento de erros de auth
- **Funcionalidades**:
  - Interceptação de erros
  - Logout automático
  - Redirecionamento

### 🌐 Conectividade
- **`useOfflineDetection.ts`**: Detecção de status offline
- **Funcionalidades**:
  - Monitoramento de conectividade
  - Notificações de status
  - Callbacks de eventos

## 📄 Páginas da Aplicação

### 👤 Gestão de Usuários
- **`Usuarios.tsx`**: CRUD de usuários
- **Funcionalidades**:
  - Listagem com filtros
  - Criação de usuários
  - Promoção de roles
  - Estatísticas

### 🏫 Gestão de Turmas
- **`MinhasTurmas.tsx`**: Gestão de turmas
- **Funcionalidades**:
  - Criação de turmas
  - Códigos de acesso
  - Gestão de membros
  - Estatísticas

### 🧠 Quizzes
- **`Quizzes.tsx`**: Gestão de quizzes
- **Funcionalidades**:
  - Criação de quizzes
  - Configuração de parâmetros
  - Controle de visibilidade
  - Estatísticas

### 📊 Sessões
- **`Sessoes.tsx`**: Histórico de sessões
- **Funcionalidades**:
  - Visualização de sessões
  - Filtros e busca
  - Detalhes de sessão
  - Exportação

## 🗄️ Banco de Dados

### 📊 Tabelas Principais
- **`user_profiles`**: Perfis de usuários
- **`classes`**: Turmas
- **`class_members`**: Membros de turmas
- **`pre_configured_quizzes`**: Quizzes pré-configurados
- **`quiz_sessions`**: Sessões de quiz
- **`class_quiz_sessions`**: Sessões de turmas
- **`question_bank`**: Banco de questões

### 🔒 Segurança
- **Row Level Security (RLS)** ativado
- **Políticas de acesso** por role
- **Autenticação JWT**
- **Refresh automático** de tokens

## 🎨 UI e Estilização

### 🎨 Design System
- **Tailwind CSS**: Framework de CSS
- **Shadcn/ui**: Componentes base
- **Radix UI**: Primitivos acessíveis
- **Lucide React**: Ícones

### 📱 Responsividade
- **Mobile-first**: Design responsivo
- **Breakpoints**: Tailwind breakpoints
- **Touch-friendly**: Interface touch
- **Accessibility**: Suporte a screen readers

## 🚀 Deploy e Build

### 🔧 Build
- **Vite**: Build tool
- **TypeScript**: Compilação
- **Tailwind**: Processamento CSS
- **ESLint**: Linting

### 🌐 Deploy
- **Vercel**: Plataforma de deploy
- **GitHub**: Integração CI/CD
- **Environment Variables**: Configuração
- **Automatic Deploy**: Deploy automático

## 📚 Documentação

### 📖 Documentação Técnica
- **README.md**: Documentação principal
- **desenvolvimento.md**: Estado do desenvolvimento
- **ESTRUTURA.md**: Este arquivo
- **docs/**: Documentação detalhada

### 🎓 Guias
- **Setup**: Configuração inicial
- **Deploy**: Guia de deploy
- **Troubleshooting**: Solução de problemas
- **Corrections**: Correções implementadas

## 🔍 Scripts e Utilitários

### 🛠️ Scripts de Desenvolvimento
- **`create-sample-data.js`**: Dados de teste
- **`debug-*.js`**: Scripts de debug
- **`test-*.js`**: Scripts de teste

### 📊 Scripts de Banco
- **`add-*.sql`**: Adições ao banco
- **`fix-*.sql`**: Correções no banco
- **`migrations/`**: Migrações

## 🧪 Testes e Qualidade

### 🔍 Linting
- **ESLint**: Linting de código
- **Prettier**: Formatação
- **TypeScript**: Verificação de tipos

### 🧪 Testes
- **Unit Tests**: Testes unitários
- **Integration Tests**: Testes de integração
- **E2E Tests**: Testes end-to-end

## 📈 Monitoramento

### 📊 Analytics
- **Vercel Analytics**: Métricas de performance
- **Google Analytics**: Análise de uso
- **Sentry**: Monitoramento de erros

### 🔍 Debug
- **Debug Mode**: Modo de debug
- **Console Logs**: Logs de desenvolvimento
- **Error Tracking**: Rastreamento de erros

---

**Última atualização**: Dezembro 2024
**Versão**: 1.0.0
**Status**: Produção
