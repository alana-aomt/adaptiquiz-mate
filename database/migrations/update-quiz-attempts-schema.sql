-- Adicionar coluna para controlar tentativas de quiz
ALTER TABLE pre_configured_quizzes
ADD COLUMN IF NOT EXISTS max_attempts INTEGER DEFAULT 1 CHECK (max_attempts > 0);

-- Adicionar coluna para rastrear tentativas do aluno
ALTER TABLE class_quiz_sessions
ADD COLUMN IF NOT EXISTS attempt_number INTEGER DEFAULT 1;

-- Criar índice para otimizar consultas por tentativas
CREATE INDEX IF NOT EXISTS idx_class_quiz_sessions_attempts 
ON class_quiz_sessions (student_id, quiz_id, attempt_number);

-- Atualizar quizzes existentes para ter 1 tentativa por padrão
UPDATE pre_configured_quizzes
SET max_attempts = 1
WHERE max_attempts IS NULL;
