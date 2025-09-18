# 🔧 Correção: "Código da turma inválido"

## 🎯 Problema Identificado

O erro **"Código da turma inválido"** ocorre devido a políticas de **Row Level Security (RLS)** muito restritivas no Supabase que impedem:

- ❌ Criação de perfis de usuário
- ❌ Criação de turmas por professores  
- ❌ Busca de turmas por código (estudantes)
- ❌ Inscrição em turmas
- ❌ Criação e visualização de quizzes

## 🛠️ Solução Implementada

### 1. Script SQL de Correção
Criado: `fix-rls-policies.sql` 

**EXECUTE ESTE SCRIPT NO SUPABASE PARA CORRIGIR O PROBLEMA:**

1. Acesse o **Supabase Dashboard**
2. Vá em **SQL Editor**  
3. Cole o conteúdo do arquivo `fix-rls-policies.sql`
4. Execute o script

### 2. Melhorias no Frontend
- ✅ Melhor detecção de tipos de erro
- ✅ Mensagens mais específicas para o usuário
- ✅ Log de erros no console para debugging

## 📋 O que foi corrigido no SQL:

### Tabela `user_profiles`
- ✅ Permitir inserção de perfis próprios
- ✅ Permitir visualização de perfis próprios  
- ✅ Permitir atualização de perfis próprios

### Tabela `classes`
- ✅ Professores podem criar turmas
- ✅ **Qualquer usuário autenticado pode buscar turmas** (essencial para códigos)
- ✅ Professores podem atualizar/deletar suas turmas

### Tabela `class_members`
- ✅ Usuários podem se inscrever em turmas
- ✅ Visualização de inscrições próprias
- ✅ Professores podem ver membros de suas turmas

### Tabelas de Quiz
- ✅ Criação e visualização de quizzes
- ✅ Salvamento de resultados
- ✅ Sessões de quiz da turma

## 🧪 Como Testar Após a Correção

### 1. Teste de Criação de Turma (Professor)
```bash
1. Faça login como professor
2. Vá para Dashboard → "Criar Nova Turma"  
3. Preencha os dados
4. Verifique se a turma é criada com sucesso
5. Anote o código gerado
```

### 2. Teste de Busca por Código (Estudante)
```bash
1. Faça login como estudante
2. Digite o código da turma criada acima
3. Clique em "Entrar na Turma"
4. Verifique se consegue ingressar sem erro
```

## ⚠️ Tipos de Erro e Soluções

### Erro RLS (Row Level Security)
```
Erro: "new row violates row-level security policy"
Código: 42501
Solução: Execute o script fix-rls-policies.sql
```

### Turma Não Encontrada  
```
Erro: "Turma não encontrada"
Código: PGRST116
Causa: Código incorreto ou turma não existe
Solução: Verificar código ou criar turma primeiro
```

### Erro de Configuração
```
Erro: "Erro de configuração do banco"
Causa: Problemas nas políticas RLS
Solução: Execute o script SQL de correção
```

## 🔍 Verificação do Status

Após executar o script SQL, você deve ver:
```
✅ Create user profiles
✅ Create and search for classes  
✅ Join classes with codes
✅ Create and take quizzes
✅ Save quiz results
```

## 📊 Monitoramento

Use o diagnóstico simples no canto inferior direito para:
- Verificar se há reloads excessivos
- Monitorar requisições de rede  
- Detectar problemas de funcionamento

## 🆘 Se o Problema Persistir

1. **Verifique o console do browser** para erros específicos
2. **Execute o script SQL novamente** no Supabase
3. **Limpe o cache do browser** (Ctrl+Shift+R)
4. **Verifique as variáveis de ambiente** no arquivo .env

---

**Status**: ✅ Problema identificado e solução implementada  
**Próximo passo**: Execute o script SQL no Supabase Dashboard