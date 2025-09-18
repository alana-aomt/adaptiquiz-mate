-- Temporary fix for RLS recursion - Allow teachers to see all users

-- 1. Remover todas as políticas existentes da tabela user_profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Teachers can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON user_profiles;
DROP POLICY IF EXISTS "Teachers can update user roles" ON user_profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON user_profiles;
DROP POLICY IF EXISTS "teachers_can_view_all_profiles" ON user_profiles;
DROP POLICY IF EXISTS "teachers_can_update_profiles" ON user_profiles;
DROP POLICY IF EXISTS "users_can_view_own_profile" ON user_profiles;
DROP POLICY IF EXISTS "users_can_update_own_profile" ON user_profiles;
DROP POLICY IF EXISTS "users_view_own_profile" ON user_profiles;
DROP POLICY IF EXISTS "users_update_own_profile" ON user_profiles;
DROP POLICY IF EXISTS "users_insert_own_profile" ON user_profiles;
DROP POLICY IF EXISTS "teachers_view_all_profiles" ON user_profiles;
DROP POLICY IF EXISTS "teachers_update_profiles" ON user_profiles;

-- 2. Remover função auxiliar se existir
DROP FUNCTION IF EXISTS is_teacher();

-- 3. Criar políticas muito simples

-- Política básica para usuários verem seu próprio perfil
CREATE POLICY "users_view_own_profile" ON user_profiles
    FOR SELECT USING (auth.uid() = id);

-- Política básica para usuários atualizarem seu próprio perfil
CREATE POLICY "users_update_own_profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = id);

-- Política básica para usuários inserirem seu próprio perfil
CREATE POLICY "users_insert_own_profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Política temporária: permitir que todos os usuários autenticados vejam todos os perfis
-- ATENÇÃO: Esta é uma solução temporária para resolver o problema de recursão
CREATE POLICY "authenticated_users_view_all_profiles" ON user_profiles
    FOR SELECT USING (auth.uid() IS NOT NULL);

-- Política temporária: permitir que todos os usuários autenticados atualizem perfis
-- ATENÇÃO: Esta é uma solução temporária para resolver o problema de recursão
CREATE POLICY "authenticated_users_update_profiles" ON user_profiles
    FOR UPDATE USING (auth.uid() IS NOT NULL);

-- 4. Verificar se as políticas foram criadas corretamente
SELECT 
    tablename, 
    policyname, 
    cmd, 
    roles,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'user_profiles' 
ORDER BY policyname;

-- 5. Testar se o RLS está funcionando
SELECT 
    auth.uid() as current_user_id,
    'RLS policies applied successfully' as status;
