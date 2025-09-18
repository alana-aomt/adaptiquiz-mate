-- Schema do banco de dados para o AdaptiQuiz Mate
-- Execute este SQL no editor SQL do Supabase

-- Tabela para banco de questões
CREATE TABLE question_bank (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  topic TEXT NOT NULL,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_answer INTEGER NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')) NOT NULL,
  explanation TEXT NOT NULL,
  usage_count INTEGER DEFAULT 0,
  success_rate DECIMAL(5,2) DEFAULT 0.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela para sessões de quiz
CREATE TABLE quiz_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  topic TEXT NOT NULL,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  total_questions INTEGER NOT NULL,
  correct_answers INTEGER NOT NULL,
  score DECIMAL(5,2) NOT NULL,
  proficiency_level TEXT NOT NULL,
  questions JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para melhor performance
CREATE INDEX idx_question_bank_topic ON question_bank(topic);
CREATE INDEX idx_question_bank_difficulty ON question_bank(difficulty);
CREATE INDEX idx_quiz_sessions_student_id ON quiz_sessions(student_id);
CREATE INDEX idx_quiz_sessions_topic ON quiz_sessions(topic);
CREATE INDEX idx_quiz_sessions_created_at ON quiz_sessions(created_at);

-- RLS (Row Level Security) - opcional para segurança
ALTER TABLE question_bank ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;

-- Políticas de acesso (permitir leitura e escrita para todos - ajuste conforme necessário)
CREATE POLICY "Allow all operations on question_bank" ON question_bank FOR ALL USING (true);
CREATE POLICY "Allow all operations on quiz_sessions" ON quiz_sessions FOR ALL USING (true);

-- Comentários para documentação
COMMENT ON TABLE question_bank IS 'Banco de questões geradas pela IA para reutilização';
COMMENT ON TABLE quiz_sessions IS 'Sessões de quiz dos alunos com resultados detalhados';

COMMENT ON COLUMN question_bank.options IS 'Array JSON com as 4 opções de resposta';
COMMENT ON COLUMN question_bank.usage_count IS 'Quantas vezes a questão foi usada';
COMMENT ON COLUMN question_bank.success_rate IS 'Percentual de acertos da questão';

COMMENT ON COLUMN quiz_sessions.questions IS 'Array JSON com detalhes de cada questão respondida';
COMMENT ON COLUMN quiz_sessions.proficiency_level IS 'Nível calculado: Iniciante, Intermediário ou Avançado';
