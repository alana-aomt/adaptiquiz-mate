-- Script para adicionar coluna max_attempts à tabela pre_configured_quizzes
-- Execute este script no SQL Editor do Supabase

-- Adicionar coluna max_attempts se não existir
ALTER TABLE pre_configured_quizzes
ADD COLUMN IF NOT EXISTS max_attempts INTEGER DEFAULT 1;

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

-- Atualizar registros existentes para ter 1 tentativa por padrão
UPDATE pre_configured_quizzes
SET max_attempts = 1
WHERE max_attempts IS NULL;

-- Verificar se a coluna foi adicionada corretamente
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'pre_configured_quizzes' 
AND column_name = 'max_attempts';
