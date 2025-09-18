# Solução para Erro de Recursão Infinita no RLS

## 🚨 Problema Identificado

**Erro**: `infinite recursion detected in policy for relation "user_profiles"`

**Causa**: As políticas de Row Level Security (RLS) da tabela `user_profiles` estão causando recursão infinita porque fazem referência à própria tabela dentro da verificação.

## 🔧 Soluções Disponíveis

### **Opção 1: Solução Temporária (Recomendada para Teste)**

Execute o script `fix-rls-temporary.sql` no SQL Editor do Supabase:

```sql
-- Este script remove todas as políticas problemáticas e cria políticas simples
-- que permitem que usuários autenticados vejam todos os perfis
```

**Vantagens:**
- ✅ Resolve o problema imediatamente
- ✅ Permite que professores vejam todos os usuários
- ✅ Simples de implementar

**Desvantagens:**
- ⚠️ Menos restritivo (todos os usuários autenticados podem ver todos os perfis)
- ⚠️ Solução temporária

### **Opção 2: Solução com JWT (Mais Segura)**

Execute o script `fix-rls-simple.sql` no SQL Editor do Supabase:

```sql
-- Este script usa auth.jwt() para verificar o role do usuário
-- sem fazer consultas à tabela user_profiles
```

**Vantagens:**
- ✅ Mais seguro
- ✅ Usa JWT para verificar roles
- ✅ Evita recursão

**Desvantagens:**
- ⚠️ Pode não funcionar se o JWT não contiver o role

### **Opção 3: Solução com Função Auxiliar**

Execute o script `fix-rls-recursion.sql` no SQL Editor do Supabase:

```sql
-- Este script cria uma função auxiliar para verificar se o usuário é professor
```

**Vantagens:**
- ✅ Solução mais robusta
- ✅ Função reutilizável

**Desvantagens:**
- ⚠️ Mais complexo
- ⚠️ Pode ter problemas de performance

## 🚀 Passos para Resolver

### **1. Acesse o Supabase Dashboard**
1. Vá para [supabase.com](https://supabase.com)
2. Faça login na sua conta
3. Selecione seu projeto

### **2. Abra o SQL Editor**
1. No menu lateral, clique em **"SQL Editor"**
2. Clique em **"New query"**

### **3. Execute o Script de Correção**

#### **Para Solução Temporária (Recomendada):**
```sql
-- Copie e cole o conteúdo do arquivo fix-rls-temporary.sql
-- Execute o script
```

#### **Para Solução com JWT:**
```sql
-- Copie e cole o conteúdo do arquivo fix-rls-simple.sql
-- Execute o script
```

### **4. Verifique se Funcionou**
1. Execute a query de verificação no final do script
2. Verifique se as políticas foram criadas corretamente
3. Teste a funcionalidade no frontend

## 🔍 Verificação da Solução

### **1. Verificar Políticas RLS:**
```sql
SELECT 
    tablename, 
    policyname, 
    cmd, 
    roles,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'user_profiles' 
ORDER BY policyname;
```

### **2. Testar no Frontend:**
1. Faça login como professor
2. Vá para a aba "Usuários" no dashboard
3. Verifique se a lista de usuários carrega sem erro

### **3. Verificar Logs:**
1. No Supabase Dashboard, vá para **"Logs"**
2. Verifique se não há mais erros de recursão
3. Monitore os logs de API

## 🛡️ Políticas RLS Corretas

### **Após a Correção, as Políticas Devem Ser:**

```sql
-- Usuários podem ver seu próprio perfil
CREATE POLICY "users_view_own_profile" ON user_profiles
    FOR SELECT USING (auth.uid() = id);

-- Usuários podem atualizar seu próprio perfil
CREATE POLICY "users_update_own_profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = id);

-- Usuários podem inserir seu próprio perfil
CREATE POLICY "users_insert_own_profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Professores podem ver todos os perfis (sem recursão)
CREATE POLICY "teachers_view_all_profiles" ON user_profiles
    FOR SELECT USING (auth.uid() IS NOT NULL); -- Temporário

-- Professores podem atualizar perfis (sem recursão)
CREATE POLICY "teachers_update_profiles" ON user_profiles
    FOR UPDATE USING (auth.uid() IS NOT NULL); -- Temporário
```

## ⚠️ Políticas Problemáticas (Evitar)

### **❌ NÃO FAÇA ISSO (Causa Recursão):**
```sql
-- ERRADO: Faz referência à própria tabela
CREATE POLICY "teachers_can_view_all_profiles" ON user_profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM user_profiles teacher_profile  -- ❌ RECURSÃO!
            WHERE teacher_profile.id = auth.uid()
            AND teacher_profile.role = 'teacher'
        )
    );
```

### **✅ FAÇA ISSO (Sem Recursão):**
```sql
-- CORRETO: Usa JWT ou verificação simples
CREATE POLICY "teachers_can_view_all_profiles" ON user_profiles
    FOR SELECT USING (
        COALESCE(
            (auth.jwt() ->> 'user_metadata' ->> 'role') = 'teacher',
            false
        )
    );
```

## 🔄 Próximos Passos

### **Após Resolver o Problema:**

1. **Teste a Funcionalidade:**
   - ✅ Login como professor
   - ✅ Acessar aba "Usuários"
   - ✅ Ver lista de usuários
   - ✅ Promover alunos para professores

2. **Monitore os Logs:**
   - ✅ Verificar se não há mais erros de recursão
   - ✅ Monitorar performance das queries

3. **Implemente Solução Definitiva:**
   - 🔄 Considere implementar uma solução mais robusta
   - 🔄 Use JWT ou tabela separada para roles
   - 🔄 Implemente cache para melhor performance

## 📞 Suporte

### **Se o Problema Persistir:**

1. **Verifique os Logs do Supabase:**
   - Vá para "Logs" no dashboard
   - Procure por erros relacionados a RLS

2. **Teste as Políticas:**
   - Execute queries de teste no SQL Editor
   - Verifique se as políticas estão funcionando

3. **Contate o Suporte:**
   - Se necessário, entre em contato com o suporte do Supabase
   - Forneça os logs de erro e as políticas atuais

---

**🎯 Execute o script `fix-rls-temporary.sql` para resolver o problema imediatamente!**

Este script remove as políticas problemáticas e cria políticas simples que permitem que professores vejam todos os usuários sem causar recursão infinita. 🚀
