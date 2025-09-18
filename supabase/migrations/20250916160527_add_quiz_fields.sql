-- Adicionar novos campos à tabela pre_configured_quizzes
ALTER TABLE pre_configured_quizzes 
ADD COLUMN IF NOT EXISTS start_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS end_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'active', 'completed', 'cancelled'));

-- Atualizar registros existentes para ter status 'draft' se for NULL
UPDATE pre_configured_quizzes 
SET status = 'draft' 
WHERE status IS NULL;

-- Tornar status NOT NULL após atualizar todos os registros
ALTER TABLE pre_configured_quizzes 
ALTER COLUMN status SET NOT NULL;

-- Adicionar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_pre_configured_quizzes_status ON pre_configured_quizzes(status);
CREATE INDEX IF NOT EXISTS idx_pre_configured_quizzes_start_date ON pre_configured_quizzes(start_date);
CREATE INDEX IF NOT EXISTS idx_pre_configured_quizzes_end_date ON pre_configured_quizzes(end_date);
