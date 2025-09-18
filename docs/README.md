# AdaptiQuiz Mate 🧠✨

Um sistema inteligente de quizzes adaptativos para educação, desenvolvido com React, TypeScript e Supabase.

## 📖 Visão Geral

O AdaptiQuiz Mate é uma plataforma educacional completa que permite a criação e gerenciamento de quizzes adaptativos, oferecendo uma experiência personalizada de aprendizado tanto para professores quanto para alunos.

### ✨ Principais Características

- **🎯 Quizzes Adaptativos**: Sistema inteligente que ajusta a dificuldade baseada no desempenho do aluno
- **👨‍🏫 Dashboard do Professor**: Interface completa para gerenciamento de turmas, quizzes e análise de resultados
- **👨‍🎓 Dashboard do Aluno**: Interface simplificada para participação em quizzes e acompanhamento de progresso
- **📊 Análise de Performance**: Estatísticas detalhadas e relatórios de desempenho
- **🏫 Gestão de Turmas**: Sistema de códigos para entrada em turmas e organização de estudantes
- **🎨 Design Moderno**: Interface gamificada com design responsivo e acessível

## 🚀 Tecnologias Utilizadas

### Frontend
- **React 18** - Biblioteca JavaScript para interfaces de usuário
- **TypeScript** - Superset do JavaScript com tipagem estática
- **Tailwind CSS** - Framework de CSS utilitário
- **Shadcn/ui** - Componentes de UI modernos e acessíveis
- **React Router** - Roteamento para aplicações React
- **Lucide React** - Biblioteca de ícones moderna

### Backend & Database
- **Supabase** - Backend-as-a-Service com PostgreSQL
- **Row Level Security (RLS)** - Segurança de dados a nível de linha
- **Real-time subscriptions** - Atualizações em tempo real

### Ferramentas de Desenvolvimento
- **Vite** - Build tool moderna e rápida
- **ESLint** - Linter para JavaScript/TypeScript
- **Git** - Controle de versão

## 🎯 Funcionalidades Principais

### Para Professores
- 📝 **Criação de Quizzes**: Interface intuitiva para criar quizzes pré-configurados
- 🏫 **Gestão de Turmas**: Criar turmas com códigos únicos e gerenciar alunos
- 📊 **Dashboard Analítico**: Visualização de estatísticas e métricas de desempenho
- 💾 **Banco de Questões**: Visualização e gerenciamento do banco de questões
- 👥 **Gerenciamento de Usuários**: Controle de perfis e promoção de alunos para professores
- 📈 **Histórico de Sessões**: Acompanhamento detalhado de todas as sessões de quiz
- 📄 **Exportação de Dados**: Export de relatórios em formato CSV

### Para Alunos
- 🎮 **Participação em Quizzes**: Interface gamificada para responder questões
- 📱 **Dashboard Simplificado**: Visualização de turmas e quizzes disponíveis
- 🏆 **Acompanhamento de Progresso**: Visualização de pontuações e estatísticas pessoais
- 🔐 **Entrada em Turmas**: Sistema de códigos para ingressar em turmas

## 🎨 Sistema de Componentes UI Avançados

### Novos Componentes Implementados (v2.0)

#### MetricCard
- **Cards de métricas visuais** com ícones, valores e mini gráficos
- **Mini gráficos integrados**: barras e linhas para visualização de dados
- **Indicadores de tendência** com variações positivas/negativas
- **Hover effects** e animações suaves

#### UserAvatar & UserAvatarGroup
- **Avatares inteligentes** com indicadores de status (online/offline/away/busy)
- **Badges de função** (aluno/professor/admin) com cores distintas
- **Tooltips informativos** com detalhes do usuário
- **Grupos de avatares** com contador de usuários extras

#### ProgressRing
- **Indicadores circulares** de progresso com múltiplas variantes
- **Multi-segmentos** para visualização de dados categorizados
- **Gradientes customizáveis** para efeitos visuais avançados
- **Tamanhos responsivos** (sm/md/lg/xl)

#### StatusBadge
- **Badges contextuais** para diferentes tipos de status
- **Componentes especializados**: DifficultyBadge, QuizStatusBadge, SessionStatusBadge
- **Animações de pulso** para estados ativos
- **Paleta de cores semântica** (sucesso/atenção/erro/info)

#### SearchBar Avançada
- **Busca com filtros múltiplos** e dropdown de opções
- **Chips de filtros ativos** com remoção individual
- **Contadores de resultados** por categoria
- **Busca rápida** para casos simples

#### Timeline & TimelineItem
- **Timeline visual** para histórico de sessões
- **Cards de sessão** com informações detalhadas
- **Conectores visuais** entre itens
- **Versão compacta** para layouts densos
- **Metadados customizáveis** por item

### Dashboards Aprimorados

#### Dashboard do Professor Avançado
- **Métricas visuais** com mini gráficos integrados
- **Distribuição de dificuldade** com progress rings
- **Timeline de sessões** com filtros avançados
- **Cards de estatísticas** com indicadores de tendência

#### Dashboard do Aluno Aprimorado
- **Métricas de progresso** pessoal
- **Sequência de estudos** com visualização de conquistas
- **Cards de quiz** com informações da turma
- **Interface gamificada** com elementos motivacionais

## 🔧 Otimizações de Performance

### Sistema de Cache Inteligente
- **Cache persistente** com duração de 2 minutos
- **Refetch inteligente** baseado em staleness (30 segundos)
- **Preservação de estado** durante mudanças de visibilidade da aba

### Otimizações React
- **React.memo** para componentes principais
- **useCallback** e **useMemo** para evitar re-renderizações
- **Componentes memorizados** para elementos repetitivos
- **Lazy loading** de componentes não críticos

### Gerenciamento de Estado
- **Estado local otimizado** com hooks personalizados
- **usePersistentData** para dados com cache inteligente
- **useStableLoading** para controle de loading states
- **usePageVisibility** para monitoramento de visibilidade

## 🛡️ Segurança

### Autenticação e Autorização
- **Supabase Auth** para gerenciamento de usuários
- **Row Level Security (RLS)** para proteção de dados
- **Políticas granulares** para controle de acesso
- **Validação de papéis** (professor/aluno)

### Proteção de Dados
- **Códigos de turma** protegidos e únicos
- **Sessões seguras** com validação de usuário
- **Sanitização** de entradas de dados

## 📱 Responsividade

- **Design Mobile-First** com breakpoints otimizados
- **Interface adaptativa** para tablets e desktops
- **Navegação touch-friendly** para dispositivos móveis
- **Componentes flexíveis** que se adaptam ao tamanho da tela

## 🎮 Gamificação

### Elementos Visuais
- **Gradientes dinâmicos** e animações suaves
- **Ícones interativos** com feedback visual
- **Cards de estatísticas** com design atrativo
- **Progress indicators** para motivação

### Feedback do Usuário
- **Toasts informativos** para ações do usuário
- **Estados de loading** elegantes
- **Animações de transição** suaves
- **Micro-interações** responsivas

## 🔍 Monitoramento e Debug

### Ferramentas de Diagnóstico
- **Drawer de monitoramento** para análise de performance
- **Detecção de recarregamentos** de página
- **Monitoramento de visibilidade** de abas
- **Logs estruturados** para debugging

### Métricas de Performance
- **Tempo de carregamento** de componentes
- **Frequência de re-renderizações**
- **Cache hit/miss rates**
- **Tempo de resposta** das APIs

## 📁 Estrutura do Projeto

### Organização de Arquivos

```
adaptiquiz-mate/
├── src/                          # Código fonte da aplicação
│   ├── components/               # Componentes React
│   │   ├── ui/                  # Componentes de UI base (shadcn/ui)
│   │   └── ...                  # Componentes específicos da aplicação
│   ├── hooks/                   # Hooks personalizados
│   ├── pages/                   # Páginas da aplicação
│   ├── services/                # Serviços (API, Supabase)
│   └── lib/                     # Utilitários e helpers
├── database/                     # Scripts SQL e migrações
│   ├── supabase-schema.sql      # Schema principal do banco
│   ├── supabase-schema-auth.sql # Schema de autenticação
│   ├── fix-rls-*.sql           # Scripts de correção RLS
│   └── ...                     # Outros scripts SQL
├── docs/                        # Documentação do projeto
│   ├── README.md               # Documentação principal
│   ├── AUTHENTICATION_SETUP.md # Setup de autenticação
│   ├── CLASS_MANAGEMENT.md     # Gestão de turmas
│   └── ...                     # Outros documentos
├── scripts/                     # Scripts de debug e utilitários
│   ├── debug-*.js              # Scripts de debug
│   ├── create-*.cjs            # Scripts de criação de dados
│   └── test-*.cjs              # Scripts de teste
└── ...                         # Arquivos de configuração
```

### Estrutura de Arquivos dos Novos Componentes

```
src/components/ui/
├── metric-card.tsx          # Cards de métricas com mini gráficos
├── user-avatar.tsx          # Avatares com status e badges
├── progress-ring.tsx        # Indicadores circulares de progresso
├── status-badge.tsx         # Badges contextuais e especializados
├── search-bar.tsx          # Busca avançada com filtros
├── timeline-item.tsx       # Timeline e itens de histórico
└── ... (componentes base existentes)

src/components/
├── EnhancedTeacherDashboard.tsx    # Dashboard aprimorado para professores
├── EnhancedStudentDashboard.tsx    # Dashboard aprimorado para alunos
└── ComponentShowcase.tsx          # Demonstração de todos os componentes
```

### Padrões de Design Implementados

#### Design System Consistente
- **Paleta de cores semântica** com variáveis CSS customizadas
- **Tipografia hierárquica** com tamanhos padronizados
- **Espaçamento sistemático** baseado em múltiplos de 4px
- **Sombras elegantes** com gradientes sutis

#### Componentes Compostos
- **Separation of Concerns**: Cada componente tem responsabilidade única
- **Props tipadas** com TypeScript para maior segurança
- **Variants API** para diferentes estilos e tamanhos
- **Compound Components** para funcionalidades complexas

#### Responsividade Avançada
- **Mobile-first approach** com breakpoints otimizados
- **Grid adaptativo** que se ajusta automaticamente
- **Componentes flexíveis** que funcionam em qualquer tela
- **Touch-friendly** para dispositivos móveis

#### Performance e Acessibilidade
- **React.memo** para prevenção de re-renderizações
- **Lazy loading** de componentes pesados
- **ARIA labels** e roles para screen readers
- **Navegação por teclado** completa
- **Contraste otimizado** para WCAG compliance

## Project info

**URL**: https://lovable.dev/projects/39874b0b-7e69-4808-8c77-13a7434e1a36

## Configuração

### 1. Configurar API Key da OpenAI

Para usar o sistema, você precisa configurar sua chave da API OpenAI:

1. Copie o arquivo `.env.example` para `.env`:
   ```sh
   cp .env.example .env
   ```

2. Edite o arquivo `.env` e substitua `your_openai_api_key_here` pela sua chave real da OpenAI:
   ```
   VITE_OPENAI_API_KEY=sk-proj-sua_chave_aqui
   ```

3. Obtenha sua chave em: https://platform.openai.com/api-keys

**Nota**: A chave será usada apenas para gerar as questões do quiz. O custo aproximado é de $0.01-0.03 por quiz.

### 2. Configurar Supabase (Banco de Dados)

Para monitoramento e persistência de dados:

1. Crie uma conta em: https://supabase.com
2. Crie um novo projeto
3. No editor SQL do Supabase, execute o arquivo `supabase-schema.sql`
4. Vá em Settings > API e copie:
   - Project URL
   - anon public key
5. Adicione no arquivo `.env`:
   ```
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua_chave_anonima
   ```

### 3. Funcionalidades do Sistema

#### Para Alunos:
- ✅ Quiz adaptativo com IA
- ✅ Identificação por nome/ID
- ✅ Dificuldade que se ajusta automaticamente
- ✅ Explicações detalhadas das respostas

#### Para Professores:
- ✅ Dashboard de monitoramento
- ✅ Histórico completo de todos os alunos
- ✅ Estatísticas de performance
- ✅ Identificação de tópicos difíceis
- ✅ Exportação de dados para CSV
- ✅ Banco de questões reutilizável

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/39874b0b-7e69-4808-8c77-13a7434e1a36) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/39874b0b-7e69-4808-8c77-13a7434e1a36) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
