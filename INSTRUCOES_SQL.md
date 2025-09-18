# Instruções para Adicionar Coluna max_attempts

## ⚠️ IMPORTANTE: Execute este SQL no Supabase

### 1. Acesse o Supabase Dashboard
- Vá para: https://supabase.com/dashboard
- Selecione seu projeto
- Clique em "SQL Editor"

### 2. Execute este SQL:

```sql
-- Adicionar coluna max_attempts à tabela pre_configured_quizzes
ALTER TABLE pre_configured_quizzes 
ADD COLUMN IF NOT EXISTS max_attempts INTEGER DEFAULT 1;

-- Atualizar registros existentes para ter 1 tentativa por padrão
UPDATE pre_configured_quizzes 
SET max_attempts = 1 
WHERE max_attempts IS NULL;

-- Adicionar constraint para garantir que max_attempts seja positivo
-- (Execute apenas se a constraint não existir)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'max_attempts_positive' 
        AND table_name = 'pre_configured_quizzes'
    ) THEN
        ALTER TABLE pre_configured_quizzes 
        ADD CONSTRAINT max_attempts_positive CHECK (max_attempts > 0);
    END IF;
END $$;

-- Verificar se a coluna foi adicionada
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'pre_configured_quizzes' 
AND column_name = 'max_attempts';
```

### 3. Após executar o SQL:
- ✅ O campo "Tentativas" aparecerá nos formulários
- ✅ A funcionalidade de controle de tentativas funcionará
- ✅ Não haverá mais erro 400

### 4. Teste:
1. Crie um novo quiz
2. Defina o número de tentativas
3. Edite um quiz existente
4. Verifique se o campo aparece corretamente
