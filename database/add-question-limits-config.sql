-- Adicionar configurações de limite de questões por tópico
-- Execute este SQL no editor SQL do Supabase

-- Tabela para configurações do sistema
CREATE TABLE IF NOT EXISTS system_config (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  config_key TEXT UNIQUE NOT NULL,
  config_value JSONB NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserir configuração padrão para limite de questões
INSERT INTO system_config (config_key, config_value, description) 
VALUES (
  'question_limits',
  '{
    "default_limit": 50,
    "topic_limits": {},
    "enabled": true,
    "reuse_existing": false
  }'::jsonb,
  'Configurações de limite de questões por tópico'
) ON CONFLICT (config_key) DO NOTHING;

-- Função para verificar se deve gerar novas questões
CREATE OR REPLACE FUNCTION should_generate_new_questions(
  p_topic TEXT,
  p_difficulty TEXT DEFAULT NULL
) RETURNS BOOLEAN AS $$
DECLARE
  config_data JSONB;
  topic_limit INTEGER;
  current_count INTEGER;
  default_limit INTEGER;
  enabled BOOLEAN;
  reuse_existing BOOLEAN;
BEGIN
  -- Buscar configurações
  SELECT config_value INTO config_data 
  FROM system_config 
  WHERE config_key = 'question_limits';
  
  -- Se não há configuração, usar padrão (sempre gerar)
  IF config_data IS NULL THEN
    RETURN TRUE;
  END IF;
  
  -- Extrair configurações
  enabled := COALESCE((config_data->>'enabled')::BOOLEAN, TRUE);
  reuse_existing := COALESCE((config_data->>'reuse_existing')::BOOLEAN, FALSE);
  default_limit := COALESCE((config_data->>'default_limit')::INTEGER, 50);
  
  -- Se não está habilitado, sempre gerar
  IF NOT enabled THEN
    RETURN TRUE;
  END IF;
  
  -- Se deve reutilizar existentes, verificar limite
  IF reuse_existing THEN
    -- Buscar limite específico do tópico
    topic_limit := COALESCE(
      (config_data->'topic_limits'->>p_topic)::INTEGER,
      default_limit
    );
    
    -- Contar questões existentes para o tópico
    SELECT COUNT(*) INTO current_count
    FROM question_bank
    WHERE topic = p_topic
    AND (p_difficulty IS NULL OR difficulty = p_difficulty);
    
    -- Se já atingiu o limite, não gerar novas
    IF current_count >= topic_limit THEN
      RETURN FALSE;
    END IF;
  END IF;
  
  -- Por padrão, sempre gerar novas questões
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Função para obter configurações de limite
CREATE OR REPLACE FUNCTION get_question_limits() RETURNS JSONB AS $$
DECLARE
  config_data JSONB;
BEGIN
  SELECT config_value INTO config_data 
  FROM system_config 
  WHERE config_key = 'question_limits';
  
  RETURN COALESCE(config_data, '{"enabled": true, "reuse_existing": false, "default_limit": 50}'::jsonb);
END;
$$ LANGUAGE plpgsql;

-- Função para atualizar configurações
CREATE OR REPLACE FUNCTION update_question_limits(
  p_config JSONB
) RETURNS BOOLEAN AS $$
BEGIN
  INSERT INTO system_config (config_key, config_value, description)
  VALUES ('question_limits', p_config, 'Configurações de limite de questões por tópico')
  ON CONFLICT (config_key) 
  DO UPDATE SET 
    config_value = EXCLUDED.config_value,
    updated_at = NOW();
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_question_bank_topic_difficulty ON question_bank(topic, difficulty);
CREATE INDEX IF NOT EXISTS idx_system_config_key ON system_config(config_key);

-- Comentários
COMMENT ON TABLE system_config IS 'Configurações do sistema AdaptiQuiz';
COMMENT ON FUNCTION should_generate_new_questions IS 'Verifica se deve gerar novas questões baseado nos limites configurados';
COMMENT ON FUNCTION get_question_limits IS 'Retorna as configurações atuais de limite de questões';
COMMENT ON FUNCTION update_question_limits IS 'Atualiza as configurações de limite de questões';
