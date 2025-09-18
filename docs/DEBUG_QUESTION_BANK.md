# 🔍 Debug - Questões Antigas Não Aparecem

## 🎯 Problema
As questões previamente cadastradas no `question_bank` não estão aparecendo na nova aba "Banco de Questões", apenas as novas.

## 🔧 Soluções para Investigar

### 1. **Verificar Logs no Console**
1. Abra o DevTools (F12)
2. Vá para a aba "Console"
3. Acesse a aba "Banco de Questões" no painel do professor
4. Verifique os logs que começam com:
   - "Debug - Todas as questões:"
   - "Buscando questões com filtros:"
   - "Resultado da query:"
   - "Tópicos encontrados:"
   - "Dados finais:"

### 2. **Executar Script SQL de Debug**
Execute este SQL no Supabase SQL Editor:

```sql
-- 1. Verificar estrutura da tabela
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'question_bank' 
ORDER BY ordinal_position;

-- 2. Verificar todas as questões existentes
SELECT 
  id,
  topic,
  question,
  options,
  correct_answer,
  difficulty,
  created_at
FROM question_bank 
ORDER BY created_at DESC 
LIMIT 10;

-- 3. Contar questões por data
SELECT 
  DATE(created_at) as data_criacao,
  COUNT(*) as total_questoes
FROM question_bank 
GROUP BY DATE(created_at)
ORDER BY data_criacao DESC;

-- 4. Verificar políticas RLS
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'question_bank';
```

### 3. **Possíveis Causas**

#### **A. Problema de RLS (Row Level Security)**
Se as políticas RLS estão bloqueando o acesso:
```sql
-- Verificar se RLS está ativo
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'question_bank';

-- Se necessário, temporariamente desabilitar RLS para teste
-- ALTER TABLE question_bank DISABLE ROW LEVEL SECURITY;
```

#### **B. Estrutura de Dados Diferente**
Questões antigas podem ter estrutura diferente:
```sql
-- Verificar se há questões com opções em formato diferente
SELECT 
  id,
  topic,
  question,
  options,
  CASE 
    WHEN options IS NULL THEN 'NULL'
    WHEN jsonb_typeof(options) = 'array' THEN 'ARRAY'
    WHEN jsonb_typeof(options) = 'string' THEN 'STRING'
    ELSE 'OTHER'
  END as tipo_opcoes
FROM question_bank 
ORDER BY created_at DESC 
LIMIT 5;
```

#### **C. Problema de Paginação**
O limite de 10 questões por página pode estar ocultando questões antigas:
```sql
-- Verificar se há mais de 10 questões
SELECT COUNT(*) as total_questoes FROM question_bank;

-- Verificar questões mais antigas
SELECT 
  id,
  topic,
  question,
  created_at
FROM question_bank 
ORDER BY created_at ASC 
LIMIT 5;
```

### 4. **Teste de Inserção**
Para verificar se o problema é de leitura ou escrita:

```sql
-- Inserir uma questão de teste
INSERT INTO question_bank (
  topic,
  question,
  options,
  correct_answer,
  difficulty,
  explanation
) VALUES (
  'Teste Debug',
  'Esta questão de teste aparece no banco?',
  '["Sim", "Não", "Talvez", "Não sei"]'::jsonb,
  0,
  'easy',
  'Questão de teste para debug'
) RETURNING *;

-- Verificar se foi inserida
SELECT * FROM question_bank WHERE topic = 'Teste Debug';
```

### 5. **Verificar no Frontend**
1. **Acesse a aba "Banco de Questões"**
2. **Abra o console (F12)**
3. **Procure pelos logs de debug**
4. **Verifique se "Debug - Todas as questões" mostra as questões antigas**

### 6. **Soluções Baseadas no Problema**

#### **Se RLS está bloqueando:**
```sql
-- Criar política mais permissiva
CREATE POLICY "Allow all authenticated users to read question_bank" 
ON question_bank FOR SELECT 
TO authenticated 
USING (true);
```

#### **Se estrutura de dados é diferente:**
```sql
-- Migrar dados antigos para novo formato
UPDATE question_bank 
SET options = '["Opção A", "Opção B", "Opção C", "Opção D"]'::jsonb
WHERE options IS NULL OR jsonb_array_length(options) = 0;
```

#### **Se problema é de paginação:**
- Aumentar o limite de questões por página
- Verificar se a paginação está funcionando corretamente

## 🎯 Próximos Passos

1. **Execute os scripts SQL acima**
2. **Verifique os logs no console**
3. **Reporte o que encontrou** para que eu possa ajudar a resolver

## 📝 Logs Esperados

Se tudo estiver funcionando, você deve ver no console:
```
Debug - Todas as questões: [array com todas as questões]
Buscando questões com filtros: {topic: undefined, difficulty: undefined, ...}
Resultado da query: {data: [array], error: null, count: X}
Tópicos encontrados: [array com tópicos]
Dados finais: {questions: X, topics: Y, totalPages: Z, ...}
```

Se algum desses logs mostrar erro ou dados vazios, sabemos onde está o problema!
