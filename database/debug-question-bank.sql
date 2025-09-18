-- Script para debug do question_bank
-- Execute no Supabase SQL Editor

-- 1. Verificar estrutura da tabela question_bank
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
  explanation,
  created_at
FROM question_bank 
ORDER BY created_at DESC 
LIMIT 10;

-- 3. Verificar se há questões com opções vazias ou nulas
SELECT 
  id,
  topic,
  question,
  options,
  CASE 
    WHEN options IS NULL THEN 'NULL'
    WHEN jsonb_array_length(options) = 0 THEN 'VAZIO'
    ELSE 'OK'
  END as status_opcoes,
  created_at
FROM question_bank 
ORDER BY created_at DESC 
LIMIT 10;

-- 4. Contar questões por tópico
SELECT 
  topic,
  COUNT(*) as total,
  COUNT(CASE WHEN options IS NOT NULL AND jsonb_array_length(options) > 0 THEN 1 END) as com_opcoes,
  COUNT(CASE WHEN options IS NULL OR jsonb_array_length(options) = 0 THEN 1 END) as sem_opcoes
FROM question_bank 
GROUP BY topic 
ORDER BY total DESC;

-- 5. Verificar políticas RLS
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'question_bank';

-- 6. Testar inserção de uma questão de exemplo
INSERT INTO question_bank (
  topic,
  question,
  options,
  correct_answer,
  difficulty,
  explanation
) VALUES (
  'Teste',
  'Esta é uma questão de teste?',
  '["Sim", "Não", "Talvez", "Não sei"]'::jsonb,
  0,
  'easy',
  'Esta é uma questão de teste para verificar se a inserção funciona.'
) RETURNING *;

-- 7. Verificar se a questão foi inserida
SELECT * FROM question_bank WHERE topic = 'Teste';
