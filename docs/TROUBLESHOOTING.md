# Guia de Solução de Problemas - AdaptiQuiz

## 🚨 Problema: "Código da turma inválido"

### **Diagnóstico:**
O erro "Código da turma inválido" ocorre quando você tenta entrar em uma turma que **não existe no banco de dados**.

### **Causa Raiz:**
- ❌ **Nenhuma turma foi criada ainda**
- ❌ **O código digitado não existe**
- ❌ **Problema de permissões no banco**

## 🔧 Solução Passo a Passo

### **1. Verificar se há Turmas no Sistema**

#### **Para Professores:**
1. **Faça login** como professor
2. **Vá para** a aba "Turmas"
3. **Verifique** se há turmas listadas
4. **Se não houver turmas**, crie uma nova

#### **Para Alunos:**
1. **Peça ao professor** para criar uma turma
2. **Solicite o código** da turma
3. **Use o código correto** para entrar

### **2. Criar uma Turma (Professor)**

1. **Acesse** o dashboard do professor
2. **Clique em** "Nova Turma"
3. **Preencha** os campos:
   - Nome da turma (ex: "Matemática 2024")
   - Descrição (opcional)
4. **Clique em** "Criar Turma"
5. **Anote o código** gerado (ex: "ABC123")
6. **Compartilhe o código** com os alunos

### **3. Entrar em uma Turma (Aluno)**

1. **Acesse** o dashboard do aluno
2. **Digite o código** da turma (ex: "ABC123")
3. **Clique em** "Entrar na Turma"
4. **Aguarde** a confirmação

## 🎯 Fluxo Correto de Uso

### **Primeira Vez (Setup Inicial):**

1. **Professor se registra** → Vira aluno automaticamente
2. **Administrador promove** o professor
3. **Professor cria turma** → Recebe código
4. **Professor compartilha** código com alunos
5. **Alunos entram** na turma usando o código

### **Uso Normal:**

1. **Professor cria turma** → Código gerado
2. **Professor compartilha** código
3. **Alunos entram** na turma
4. **Professor cria quizzes** para a turma
5. **Alunos fazem** os quizzes

## 🔍 Verificações de Debug

### **Se o problema persistir:**

1. **Verifique o console** do navegador (F12)
2. **Procure por erros** de rede ou JavaScript
3. **Verifique se** as variáveis de ambiente estão corretas
4. **Confirme se** o schema SQL foi executado

### **Logs Úteis:**
```javascript
// No console do navegador, execute:
console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('Supabase Key:', import.meta.env.VITE_SUPABASE_ANON_KEY);
```

## 🛠️ Soluções Alternativas

### **Se não conseguir criar turmas:**

1. **Verifique permissões** no Supabase
2. **Execute o schema** `supabase-schema-auth.sql`
3. **Verifique se** as políticas RLS estão ativas
4. **Confirme se** o usuário é professor

### **Se o código não funcionar:**

1. **Verifique se** o código está correto
2. **Confirme se** a turma existe
3. **Teste com** um código recém-criado
4. **Verifique se** não há espaços extras

## 📋 Checklist de Verificação

### **Para Professores:**
- [ ] Usuário está logado como professor
- [ ] Pode acessar a aba "Turmas"
- [ ] Consegue criar novas turmas
- [ ] Recebe código ao criar turma
- [ ] Código é compartilhado corretamente

### **Para Alunos:**
- [ ] Usuário está logado como aluno
- [ ] Pode acessar o dashboard do aluno
- [ ] Campo de código está funcionando
- [ ] Código digitado está correto
- [ ] Turma existe no sistema

### **Para Administradores:**
- [ ] Schema SQL foi executado
- [ ] Políticas RLS estão ativas
- [ ] Variáveis de ambiente estão corretas
- [ ] Supabase está funcionando

## 🚀 Teste Rápido

### **Para testar se tudo está funcionando:**

1. **Crie uma conta** como professor
2. **Peça para ser promovido** a professor
3. **Crie uma turma** de teste
4. **Anote o código** gerado
5. **Crie uma conta** como aluno
6. **Tente entrar** na turma com o código
7. **Verifique se** funcionou

## 📞 Suporte

### **Se nada funcionar:**

1. **Verifique** se o Supabase está online
2. **Confirme** se as credenciais estão corretas
3. **Execute** o schema SQL novamente
4. **Verifique** os logs do Supabase
5. **Teste** com uma conta nova

---

**🎯 Lembre-se:** O sistema está funcionando corretamente! O problema é que você precisa **criar uma turma primeiro** antes de tentar entrar nela. 🚀
