-- Criar tabela user_profiles se ela não existir

-- 1. Criar a tabela user_profiles
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Habilitar RLS na tabela
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- 3. Criar função para inserir perfil automaticamente quando um usuário se registra
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_profiles (id, name, email, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'role', 'student')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Criar trigger para inserir perfil automaticamente
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. Função para verificar se uma política existe
CREATE OR REPLACE FUNCTION policy_exists(table_name text, policy_name text)
RETURNS boolean AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = table_name AND policyname = policy_name
    );
END;
$$ LANGUAGE plpgsql;

-- 6. Criar políticas RLS
DO $$
BEGIN
    -- Política para usuários verem seu próprio perfil
    IF NOT policy_exists('user_profiles', 'users_can_view_own_profile') THEN
        CREATE POLICY "users_can_view_own_profile" ON user_profiles
            FOR SELECT USING (id = auth.uid());
        RAISE NOTICE 'Política users_can_view_own_profile criada';
    END IF;

    -- Política para usuários atualizarem seu próprio perfil
    IF NOT policy_exists('user_profiles', 'users_can_update_own_profile') THEN
        CREATE POLICY "users_can_update_own_profile" ON user_profiles
            FOR UPDATE USING (id = auth.uid());
        RAISE NOTICE 'Política users_can_update_own_profile criada';
    END IF;

    -- Política para professores verem todos os perfis
    IF NOT policy_exists('user_profiles', 'teachers_can_view_all_profiles') THEN
        CREATE POLICY "teachers_can_view_all_profiles" ON user_profiles
            FOR SELECT USING (
                EXISTS (
                    SELECT 1 FROM user_profiles teacher_profile
                    WHERE teacher_profile.id = auth.uid()
                    AND teacher_profile.role = 'teacher'
                )
            );
        RAISE NOTICE 'Política teachers_can_view_all_profiles criada';
    END IF;

    -- Política para professores atualizarem perfis
    IF NOT policy_exists('user_profiles', 'teachers_can_update_profiles') THEN
        CREATE POLICY "teachers_can_update_profiles" ON user_profiles
            FOR UPDATE USING (
                EXISTS (
                    SELECT 1 FROM user_profiles teacher_profile
                    WHERE teacher_profile.id = auth.uid()
                    AND teacher_profile.role = 'teacher'
                )
            );
        RAISE NOTICE 'Política teachers_can_update_profiles criada';
    END IF;

    -- Política para inserção de novos perfis (necessário para o trigger)
    IF NOT policy_exists('user_profiles', 'allow_insert_during_signup') THEN
        CREATE POLICY "allow_insert_during_signup" ON user_profiles
            FOR INSERT WITH CHECK (true);
        RAISE NOTICE 'Política allow_insert_during_signup criada';
    END IF;
END $$;

-- 7. Migrar usuários existentes do auth.users para user_profiles (se houver)
INSERT INTO public.user_profiles (id, name, email, role)
SELECT 
    id,
    COALESCE(raw_user_meta_data->>'name', email) as name,
    email,
    COALESCE(raw_user_meta_data->>'role', 'student') as role
FROM auth.users 
WHERE id NOT IN (SELECT id FROM public.user_profiles)
ON CONFLICT (id) DO NOTHING;

-- 8. Limpar função auxiliar
DROP FUNCTION IF EXISTS policy_exists(text, text);

-- 9. Mostrar resultado
SELECT 'Tabela user_profiles criada/verificada com sucesso' as status;
SELECT COUNT(*) as total_usuarios FROM public.user_profiles;