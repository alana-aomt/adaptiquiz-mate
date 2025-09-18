# AdaptiQuiz Mate 🧠

Sistema inteligente de quiz adaptativo que se ajusta ao conhecimento do usuário, proporcionando uma experiência de aprendizado personalizada e eficaz.

## 🚀 Funcionalidades

### Para Estudantes
- **Quiz Adaptativo**: Sistema que ajusta a dificuldade baseado no desempenho
- **Feedback Detalhado**: Explicações completas para cada questão
- **Histórico de Sessões**: Acompanhamento do progresso ao longo do tempo
- **Interface Intuitiva**: Design moderno e responsivo

### Para Professores
- **Gestão de Turmas**: Criação e gerenciamento de classes
- **Banco de Questões**: Biblioteca personalizável de questões
- **Analytics**: Relatórios detalhados de desempenho dos alunos
- **Controle de Acesso**: Gerenciamento de usuários e permissões

## 🛠️ Tecnologias

- **Frontend**: React 18 + TypeScript + Vite
- **UI**: Tailwind CSS + Radix UI + Shadcn/ui
- **Backend**: Supabase (PostgreSQL + Auth + Real-time)
- **IA**: OpenAI GPT-4 para geração de questões
- **Deploy**: Vercel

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

## 📊 Estrutura do Banco

- **quiz_sessions**: Sessões de quiz dos alunos
- **class_quiz_sessions**: Sessões de turmas
- **question_bank**: Banco de questões
- **user_profiles**: Perfis de usuários
- **classes**: Turmas e códigos de acesso

## 🎯 Roadmap

- [ ] Sistema de conquistas
- [ ] Relatórios avançados
- [ ] Integração com LMS
- [ ] App mobile
- [ ] Gamificação avançada

## 📄 Licença

MIT License - veja o arquivo LICENSE para detalhes.

---

**AdaptiQuiz Mate** - Transformando a educação através da tecnologia! 🚀
