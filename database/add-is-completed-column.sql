-- Adicionar coluna is_completed à tabela class_quiz_sessions
-- Esta coluna é necessária para as estatísticas do dashboard

-- Verificar se a coluna já existe antes de adicionar
DO $$ 
BEGIN
    -- Adicionar coluna is_completed se não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'class_quiz_sessions' 
        AND column_name = 'is_completed'
    ) THEN
        ALTER TABLE class_quiz_sessions 
        ADD COLUMN is_completed BOOLEAN DEFAULT FALSE;
        
        -- Atualizar registros existentes onde end_time não é null
        UPDATE class_quiz_sessions 
        SET is_completed = TRUE 
        WHERE end_time IS NOT NULL;
        
        RAISE NOTICE 'Coluna is_completed adicionada à tabela class_quiz_sessions';
    ELSE
        RAISE NOTICE 'Coluna is_completed já existe na tabela class_quiz_sessions';
    END IF;
END $$;
