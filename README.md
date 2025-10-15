# AdaptiQuiz Mate 🧠

Sistema inteligente de quiz adaptativo que se ajusta ao conhecimento do usuário, proporcionando uma experiência de aprendizado personalizada e eficaz. Desenvolvido com React, TypeScript e Supabase.

## 🚀 Funcionalidades

### Para Estudantes
- **Quiz Adaptativo**: Sistema que ajusta a dificuldade baseado no desempenho
- **Feedback Detalhado**: Explicações completas para cada questão
- **Histórico de Sessões**: Acompanhamento do progresso ao longo do tempo
- **Interface Intuitiva**: Design moderno e responsivo
- **Participação em Turmas**: Acesso via código de turma
- **Relatórios de Progresso**: Visualização do desempenho individual

### Para Professores
- **Gestão de Turmas**: Criação e gerenciamento de classes com códigos únicos
- **Banco de Questões**: Biblioteca personalizável de questões com IA
- **Analytics Avançados**: Relatórios detalhados de desempenho dos alunos
- **Controle de Acesso**: Gerenciamento de usuários e permissões
- **Criação de Quizzes**: Configuração de quizzes personalizados
- **Monitoramento em Tempo Real**: Acompanhamento de sessões ativas

## 🛠️ Tecnologias

### Frontend
- **React 18** com TypeScript
- **Vite** para build e desenvolvimento
- **Tailwind CSS** para estilização
- **Radix UI + Shadcn/ui** para componentes
- **React Router** para navegação
- **React Hook Form** para formulários

### Backend & Infraestrutura
- **Supabase** (PostgreSQL + Auth + Real-time)
- **Row Level Security (RLS)** para segurança
- **Supabase Auth** para autenticação
- **Supabase Storage** para arquivos

### IA & Integrações
- **OpenAI GPT-4** para geração de questões
- **Groq** como alternativa de IA
- **Sistema de fallback** entre provedores

### Deploy & DevOps
- **Vercel** para deploy automático
- **GitHub Actions** para CI/CD
- **Environment Variables** para configuração

## 🚀 Deploy na Vercel

### Pré-requisitos
1. Conta no GitHub
2. Conta na Vercel
3. Projeto configurado no Supabase
4. Chave API da OpenAI

### Passos para Deploy

1. **Fazer push para o GitHub**:
   ```bash
   git remote add origin https://github.com/SEU_USUARIO/adaptiquiz-mate.git
   git branch -M main
   git push -u origin main
   ```

2. **Conectar na Vercel**:
   - Acesse [vercel.com](https://vercel.com)
   - Clique em "New Project"
   - Importe o repositório do GitHub
   - Configure as variáveis de ambiente

3. **Variáveis de Ambiente**:
   ```
   VITE_SUPABASE_URL=sua_url_do_supabase
   VITE_SUPABASE_ANON_KEY=sua_chave_anonima_do_supabase
   VITE_OPENAI_API_KEY=sua_chave_da_openai
   ```

4. **Deploy**:
   - Clique em "Deploy"
   - Aguarde o processo de build
   - Acesse sua aplicação online!

## 📱 Interface

### Página de Login
- Gradiente roxo/magenta moderno
- Autenticação segura com Supabase
- Cadastro e login em uma interface

### Dashboard
- Visão geral do progresso
- Acesso rápido aos quizzes
- Navegação intuitiva

### Quiz Adaptativo
- Questões geradas dinamicamente
- Sistema de dificuldade adaptativa
- Feedback em tempo real

## 🔧 Desenvolvimento Local

```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env

# Executar em desenvolvimento
npm run dev
```

## 📊 Estrutura do Banco de Dados

### Tabelas Principais
- **quiz_sessions**: Sessões de quiz dos alunos
- **class_quiz_sessions**: Sessões de turmas
- **question_bank**: Banco de questões com IA
- **user_profiles**: Perfis de usuários
- **classes**: Turmas e códigos de acesso
- **class_members**: Relacionamento turma-aluno
- **pre_configured_quizzes**: Quizzes pré-configurados

### Segurança
- **Row Level Security (RLS)** ativado em todas as tabelas
- **Políticas de acesso** baseadas em roles (teacher/student)
- **Autenticação JWT** com refresh automático

## 🔧 Configuração Local

### Pré-requisitos
- Node.js 18+
- npm ou yarn
- Conta no Supabase
- Chave API da OpenAI

### Instalação
```bash
# Clone o repositório
git clone https://github.com/SEU_USUARIO/adaptiquiz-mate.git
cd adaptiquiz-mate

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas credenciais
```

### Variáveis de Ambiente
```env
VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anonima_do_supabase
VITE_OPENAI_API_KEY=sua_chave_da_openai
VITE_GROQ_API_KEY=sua_chave_do_groq
```

### Executar em Desenvolvimento
```bash
npm run dev
```

## 🎯 Roadmap

### Próximas Funcionalidades
- [ ] Sistema de conquistas e badges
- [ ] Relatórios avançados com gráficos
- [ ] Integração com LMS (Moodle, Canvas)
- [ ] App mobile (React Native)
- [ ] Gamificação avançada
- [ ] Chat em tempo real
- [ ] Sistema de notificações push
- [ ] Exportação de relatórios (PDF/Excel)
- [ ] Integração com calendário
- [ ] Sistema de agendamento de quizzes

## 📄 Licença

MIT License - veja o arquivo LICENSE para detalhes.

---

**AdaptiQuiz Mate** - Transformando a educação através da tecnologia! 🚀
