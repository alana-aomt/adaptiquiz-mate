-- Fix RLS policies for user management

-- Função para verificar se uma política existe
CREATE OR REPLACE FUNCTION policy_exists(table_name text, policy_name text)
RETURNS boolean AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = table_name AND policyname = policy_name
    );
END;
$$ LANGUAGE plpgsql;

-- 1. Política para permitir que professores vejam todos os perfis de usuário
DO $$
BEGIN
    IF NOT policy_exists('user_profiles', 'teachers_can_view_all_profiles') THEN
        CREATE POLICY "teachers_can_view_all_profiles" ON user_profiles
            FOR SELECT USING (
                EXISTS (
                    SELECT 1 FROM user_profiles teacher_profile
                    WHERE teacher_profile.id = auth.uid()
                    AND teacher_profile.role = 'teacher'
                )
            );
        RAISE NOTICE 'Política teachers_can_view_all_profiles criada com sucesso';
    ELSE
        RAISE NOTICE 'Política teachers_can_view_all_profiles já existe';
    END IF;
END $$;

-- 2. Política para permitir que professores atualizem perfis (para promover alunos)
DO $$
BEGIN
    IF NOT policy_exists('user_profiles', 'teachers_can_update_profiles') THEN
        CREATE POLICY "teachers_can_update_profiles" ON user_profiles
            FOR UPDATE USING (
                EXISTS (
                    SELECT 1 FROM user_profiles teacher_profile
                    WHERE teacher_profile.id = auth.uid()
                    AND teacher_profile.role = 'teacher'
                )
            );
        RAISE NOTICE 'Política teachers_can_update_profiles criada com sucesso';
    ELSE
        RAISE NOTICE 'Política teachers_can_update_profiles já existe';
    END IF;
END $$;

-- 3. Política adicional para garantir que usuários podem ver seu próprio perfil
DO $$
BEGIN
    IF NOT policy_exists('user_profiles', 'users_can_view_own_profile') THEN
        CREATE POLICY "users_can_view_own_profile" ON user_profiles
            FOR SELECT USING (id = auth.uid());
        RAISE NOTICE 'Política users_can_view_own_profile criada com sucesso';
    ELSE
        RAISE NOTICE 'Política users_can_view_own_profile já existe';
    END IF;
END $$;

-- 4. Política para permitir que usuários atualizem seu próprio perfil
DO $$
BEGIN
    IF NOT policy_exists('user_profiles', 'users_can_update_own_profile') THEN
        CREATE POLICY "users_can_update_own_profile" ON user_profiles
            FOR UPDATE USING (id = auth.uid());
        RAISE NOTICE 'Política users_can_update_own_profile criada com sucesso';
    ELSE
        RAISE NOTICE 'Política users_can_update_own_profile já existe';
    END IF;
END $$;

-- Limpar função auxiliar
DROP FUNCTION IF EXISTS policy_exists(text, text);

-- Mostrar políticas criadas
SELECT tablename, policyname, cmd, roles 
FROM pg_policies 
WHERE tablename = 'user_profiles' 
ORDER BY policyname;