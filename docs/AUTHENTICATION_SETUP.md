# Sistema de Autenticação e Turmas - AdaptiQuiz

## 🚀 Funcionalidades Implementadas

### ✅ **Sistema de Autenticação Completo**
- **Login/Registro** com email e senha
- **Todos os usuários começam como alunos** (mais seguro)
- **Professores podem promover alunos** para professores
- **Sessões persistentes** com Supabase Auth
- **Logout seguro**

### ✅ **Sistema de Turmas**
- **Professores** podem criar turmas com códigos únicos
- **Alunos** podem entrar em turmas usando códigos
- **Gerenciamento de membros** por turma
- **Códigos de 6 caracteres** gerados automaticamente

### ✅ **Quizzes Pré-configurados**
- **Professores** podem criar quizzes para suas turmas
- **Configuração completa**: título, tópico, quantidade, dificuldade
- **Alunos** veem apenas quizzes de suas turmas
- **Sessões separadas** para quizzes de turma vs. individuais

### ✅ **Dashboards Específicos**
- **Dashboard do Professor**: Criar turmas, quizzes, ver estatísticas, gerenciar usuários
- **Dashboard do Aluno**: Entrar em turmas, fazer quizzes disponíveis
- **Gerenciamento de usuários**: Professores podem promover alunos
- **Navegação intuitiva** entre diferentes seções

## 📋 Configuração do Banco de Dados

### 1. Execute o Schema SQL
```sql
-- Execute o arquivo supabase-schema-auth.sql no Supabase SQL Editor
-- Isso criará todas as tabelas necessárias:
-- - user_profiles (perfis de usuário)
-- - classes (turmas)
-- - class_members (membros das turmas)
-- - pre_configured_quizzes (quizzes pré-configurados)
-- - class_quiz_sessions (sessões de quiz das turmas)
```

### 2. Configuração de Autenticação no Supabase
1. **Vá para Authentication > Settings**
2. **Configure Site URL**: `http://localhost:5173` (desenvolvimento)
3. **Configure Redirect URLs**: `http://localhost:5173/**`
4. **Habilite Email confirmations** (opcional)

### 3. Variáveis de Ambiente
```env
# OpenAI API Key
VITE_OPENAI_API_KEY=your_openai_api_key_here

# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 🎯 Como Usar o Sistema

### **Para Professores:**

1. **Registre-se** (começará como aluno)
2. **Peça para um administrador** promover você a professor
3. **Crie uma turma**:
   - Nome da turma
   - Descrição (opcional)
   - Código gerado automaticamente
4. **Compartilhe o código** com os alunos
5. **Crie quizzes** para a turma:
   - Título do quiz
   - Tópico
   - Número de questões
   - Dificuldade
6. **Monitore resultados** no dashboard
7. **Gerencie usuários** (promover alunos para professores)

### **Para Alunos:**

1. **Registre-se** (começará automaticamente como aluno)
2. **Entre em uma turma** usando o código fornecido pelo professor
3. **Veja quizzes disponíveis** na sua turma
4. **Faça os quizzes** pré-configurados
5. **Veja seus resultados** e progresso

## 🔄 Fluxo de Uso

### **Fluxo do Professor:**
```
Login → Dashboard → Gerenciar Usuários → Criar Turma → Compartilhar Código → Criar Quiz → Monitorar Resultados
```

### **Fluxo do Aluno:**
```
Login → Dashboard → Entrar em Turma → Ver Quizzes → Fazer Quiz → Ver Resultados
```

### **Fluxo de Promoção:**
```
Aluno se registra → Professor promove → Aluno vira Professor → Acesso completo
```

## 📊 Estrutura do Banco de Dados

### **Tabelas Principais:**

1. **`user_profiles`** - Perfis de usuário
   - `id` (UUID, referência para auth.users)
   - `email`, `name`, `role` (teacher/student)

2. **`classes`** - Turmas
   - `id`, `teacher_id`, `name`, `code`, `description`

3. **`class_members`** - Membros das turmas
   - `class_id`, `student_id`, `student_name`

4. **`pre_configured_quizzes`** - Quizzes pré-configurados
   - `class_id`, `title`, `topic`, `question_count`, `difficulty`

5. **`class_quiz_sessions`** - Sessões de quiz das turmas
   - `class_id`, `quiz_id`, `student_id`, resultados completos

## 🔐 Segurança

### **Row Level Security (RLS):**
- **Professores** só veem suas próprias turmas
- **Alunos** só veem turmas que participam
- **Dados isolados** por usuário e turma
- **Políticas granulares** para cada operação

### **Autenticação:**
- **Supabase Auth** para gerenciamento de sessões
- **JWT tokens** para autenticação
- **Logout automático** em caso de erro

## 🚀 Executando o Sistema

### **1. Instalar Dependências:**
```bash
npm install
```

### **2. Configurar Variáveis:**
```bash
cp .env.example .env
# Edite o .env com suas chaves
```

### **3. Executar Schema SQL:**
- Execute `supabase-schema-auth.sql` no Supabase

### **4. Iniciar Desenvolvimento:**
```bash
npm run dev
```

### **5. Acessar:**
- **URL**: `http://localhost:5173`
- **Sistema completo** com autenticação

## 📱 Interface do Usuário

### **Tela de Login/Registro:**
- **Tabs** para alternar entre login e registro
- **Seleção de tipo** de usuário (Professor/Aluno)
- **Validação** de campos
- **Feedback visual** para erros

### **Dashboard do Professor:**
- **Visão geral** com estatísticas
- **Gerenciamento de turmas** com códigos
- **Criação de quizzes** pré-configurados
- **Monitoramento de sessões**

### **Dashboard do Aluno:**
- **Entrada em turmas** por código
- **Lista de quizzes** disponíveis
- **Histórico de resultados**

## 🔧 Funcionalidades Técnicas

### **Geração de Códigos:**
- **6 caracteres** alfanuméricos
- **Únicos** por turma
- **Geração automática** no banco

### **Sincronização de Dados:**
- **Real-time** com Supabase
- **Estados locais** otimizados
- **Cache inteligente** de dados

### **Responsividade:**
- **Mobile-first** design
- **Breakpoints** adaptativos
- **Touch-friendly** interface

## 🎉 Próximos Passos

O sistema está **completamente funcional** e pronto para uso! 

### **Possíveis Melhorias:**
- [ ] **Notificações** em tempo real
- [ ] **Relatórios** avançados
- [ ] **Gamificação** (pontos, badges)
- [ ] **Chat** entre professor e alunos
- [ ] **Upload de arquivos** para questões
- [ ] **Integração** com LMS existentes

---

**🎯 Sistema implementado com sucesso!** 

Agora você tem um **sistema completo de quizzes adaptativos** com autenticação, turmas e monitoramento de resultados! 🚀
