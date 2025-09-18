-- =============================================
-- FIX RLS POLICIES FOR ADAPTIQUIZ (SAFE VERSION)
-- =============================================
-- Este script corrige as políticas de Row Level Security
-- que estão impedindo o funcionamento normal da aplicação

-- FUNÇÃO AUXILIAR PARA VERIFICAR SE POLÍTICA EXISTE
CREATE OR REPLACE FUNCTION policy_exists(table_name text, policy_name text)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = table_name 
    AND policyname = policy_name
  );
END;
$$ LANGUAGE plpgsql;

-- 1. PERMITIR INSERÇÃO DE PERFIS DE USUÁRIO
DO $$
BEGIN
  -- Remover políticas antigas se existirem
  IF policy_exists('user_profiles', 'Users can insert their own profile') THEN
    DROP POLICY "Users can insert their own profile" ON user_profiles;
  END IF;
  
  -- Criar nova política
  CREATE POLICY "Users can insert their own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);
    
  RAISE NOTICE '✅ Policy created: Users can insert their own profile';
END $$;

DO $$
BEGIN
  IF policy_exists('user_profiles', 'Users can view their own profile') THEN
    DROP POLICY "Users can view their own profile" ON user_profiles;
  END IF;
  
  CREATE POLICY "Users can view their own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = id);
    
  RAISE NOTICE '✅ Policy created: Users can view their own profile';
END $$;

DO $$
BEGIN
  IF policy_exists('user_profiles', 'Users can update their own profile') THEN
    DROP POLICY "Users can update their own profile" ON user_profiles;
  END IF;
  
  CREATE POLICY "Users can update their own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = id);
    
  RAISE NOTICE '✅ Policy created: Users can update their own profile';
END $$;

-- 2. CORRIGIR POLÍTICAS DAS TURMAS (CLASSES)
DO $$
BEGIN
  IF policy_exists('classes', 'Teachers can create classes') THEN
    DROP POLICY "Teachers can create classes" ON classes;
  END IF;
  
  CREATE POLICY "Teachers can create classes" ON classes
    FOR INSERT WITH CHECK (
      auth.uid() = teacher_id OR
      EXISTS (
        SELECT 1 FROM user_profiles 
        WHERE id = auth.uid() AND role = 'teacher'
      )
    );
    
  RAISE NOTICE '✅ Policy created: Teachers can create classes';
END $$;

-- POLÍTICA CRÍTICA: Permitir busca por código
DO $$
BEGIN
  IF policy_exists('classes', 'Users can view classes') THEN
    DROP POLICY "Users can view classes" ON classes;
  END IF;
  
  CREATE POLICY "Users can view classes" ON classes
    FOR SELECT USING (auth.uid() IS NOT NULL);
    
  RAISE NOTICE '✅ Policy created: Users can view classes (CRITICAL for class codes)';
END $$;

DO $$
BEGIN
  IF policy_exists('classes', 'Teachers can update their classes') THEN
    DROP POLICY "Teachers can update their classes" ON classes;
  END IF;
  
  CREATE POLICY "Teachers can update their classes" ON classes
    FOR UPDATE USING (auth.uid() = teacher_id);
    
  RAISE NOTICE '✅ Policy created: Teachers can update their classes';
END $$;

DO $$
BEGIN
  IF policy_exists('classes', 'Teachers can delete their classes') THEN
    DROP POLICY "Teachers can delete their classes" ON classes;
  END IF;
  
  CREATE POLICY "Teachers can delete their classes" ON classes
    FOR DELETE USING (auth.uid() = teacher_id);
    
  RAISE NOTICE '✅ Policy created: Teachers can delete their classes';
END $$;

-- 3. CORRIGIR POLÍTICAS DE CLASS_MEMBERS
-- Permitir que usuários se inscrevam em turmas
DROP POLICY IF EXISTS "Users can join classes" ON class_members;
CREATE POLICY "Users can join classes" ON class_members
  FOR INSERT WITH CHECK (auth.uid() = student_id);

-- Permitir que usuários vejam suas próprias inscrições
DROP POLICY IF EXISTS "Users can view their memberships" ON class_members;
CREATE POLICY "Users can view their memberships" ON class_members
  FOR SELECT USING (
    auth.uid() = student_id OR 
    auth.uid() IN (
      SELECT teacher_id FROM classes WHERE id = class_id
    )
  );

-- 4. CORRIGIR POLÍTICAS DE PRE_CONFIGURED_QUIZZES
-- Permitir que professores criem quizzes
DROP POLICY IF EXISTS "Teachers can create quizzes" ON pre_configured_quizzes;
CREATE POLICY "Teachers can create quizzes" ON pre_configured_quizzes
  FOR INSERT WITH CHECK (
    auth.uid() IN (
      SELECT teacher_id FROM classes WHERE id = class_id
    )
  );

-- Permitir que membros da turma vejam quizzes
DROP POLICY IF EXISTS "Class members can view quizzes" ON pre_configured_quizzes;
CREATE POLICY "Class members can view quizzes" ON pre_configured_quizzes
  FOR SELECT USING (
    auth.uid() IN (
      SELECT teacher_id FROM classes WHERE id = class_id
    ) OR
    auth.uid() IN (
      SELECT student_id FROM class_members WHERE class_id = pre_configured_quizzes.class_id
    )
  );

-- 5. CORRIGIR POLÍTICAS DE QUIZ_SESSIONS
-- Permitir que usuários salvem suas próprias sessões
DROP POLICY IF EXISTS "Users can create quiz sessions" ON quiz_sessions;
CREATE POLICY "Users can create quiz sessions" ON quiz_sessions
  FOR INSERT WITH CHECK (auth.uid()::text = student_id);

-- Permitir que usuários vejam suas próprias sessões
DROP POLICY IF EXISTS "Users can view their quiz sessions" ON quiz_sessions;
CREATE POLICY "Users can view their quiz sessions" ON quiz_sessions
  FOR SELECT USING (auth.uid()::text = student_id);

-- 6. CORRIGIR POLÍTICAS DE CLASS_QUIZ_SESSIONS
-- Permitir que estudantes salvem sessões de quiz da turma
DROP POLICY IF EXISTS "Students can create class quiz sessions" ON class_quiz_sessions;
CREATE POLICY "Students can create class quiz sessions" ON class_quiz_sessions
  FOR INSERT WITH CHECK (auth.uid()::text = student_id);

-- Permitir que professores e estudantes vejam sessões da turma
DROP POLICY IF EXISTS "Class members can view quiz sessions" ON class_quiz_sessions;
CREATE POLICY "Class members can view quiz sessions" ON class_quiz_sessions
  FOR SELECT USING (
    auth.uid()::text = student_id OR
    auth.uid() IN (
      SELECT teacher_id FROM classes WHERE id = class_id
    )
  );

-- 7. VERIFICAR SE RLS ESTÁ HABILITADO (mas com políticas corretas)
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE pre_configured_quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_quiz_sessions ENABLE ROW LEVEL SECURITY;

-- 8. MENSAGEM DE SUCESSO
SELECT 'RLS policies have been fixed! You can now:' as message
UNION ALL
SELECT '✅ Create user profiles' 
UNION ALL
SELECT '✅ Create and search for classes'
UNION ALL
SELECT '✅ Join classes with codes'
UNION ALL
SELECT '✅ Create and take quizzes'
UNION ALL
SELECT '✅ Save quiz results';