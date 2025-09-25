-- Migração para adicionar campos do sistema adaptativo à tabela pre_configured_quizzes
-- Execute este script no SQL Editor do Supabase

-- 1. Adicionar campo ai_provider
ALTER TABLE pre_configured_quizzes 
ADD COLUMN IF NOT EXISTS ai_provider TEXT CHECK (ai_provider IN ('openai', 'groq')) DEFAULT 'openai';

-- 2. Adicionar campo question_source  
ALTER TABLE pre_configured_quizzes 
ADD COLUMN IF NOT EXISTS question_source TEXT CHECK (question_source IN ('ia', 'banco', 'misto')) DEFAULT 'misto';

-- 3. Adicionar campo time_limit_minutes (se não existir)
ALTER TABLE pre_configured_quizzes 
ADD COLUMN IF NOT EXISTS time_limit_minutes INTEGER DEFAULT 15 CHECK (time_limit_minutes > 0);

-- 4. Atualizar registros existentes com valores padrão
UPDATE pre_configured_quizzes 
SET 
  ai_provider = 'openai',
  question_source = 'misto',
  time_limit_minutes = 15
WHERE 
  ai_provider IS NULL 
  OR question_source IS NULL 
  OR time_limit_minutes IS NULL;

-- 5. Adicionar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_pre_configured_quizzes_ai_provider ON pre_configured_quizzes(ai_provider);
CREATE INDEX IF NOT EXISTS idx_pre_configured_quizzes_question_source ON pre_configured_quizzes(question_source);

-- 6. Verificar se os campos foram adicionados corretamente
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'pre_configured_quizzes' 
  AND column_name IN ('ai_provider', 'question_source', 'time_limit_minutes')
ORDER BY column_name;

-- 7. Comentários para documentação
COMMENT ON COLUMN pre_configured_quizzes.ai_provider IS 'Provedor de IA usado: openai ou groq';
COMMENT ON COLUMN pre_configured_quizzes.question_source IS 'Fonte das questões: ia (gerar sempre), banco (usar existentes), misto (banco primeiro, IA se necessário)';
COMMENT ON COLUMN pre_configured_quizzes.time_limit_minutes IS 'Tempo limite do quiz em minutos';
