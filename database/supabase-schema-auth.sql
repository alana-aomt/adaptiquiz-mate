-- Schema atualizado para autenticação e turmas
-- Execute este script no Supabase SQL Editor

-- Habilitar RLS (Row Level Security)
ALTER TABLE IF EXISTS question_bank ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS quiz_sessions ENABLE ROW LEVEL SECURITY;

-- Criar tabela de perfis de usuário
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela de turmas
CREATE TABLE IF NOT EXISTS classes (
  id SERIAL PRIMARY KEY,
  teacher_id UUID REFERENCES auth.users(id) NOT NULL,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela de membros das turmas
CREATE TABLE IF NOT EXISTS class_members (
  id SERIAL PRIMARY KEY,
  class_id INTEGER REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES auth.users(id) NOT NULL,
  student_name TEXT NOT NULL,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(class_id, student_id)
);

-- Criar tabela de quizzes pré-configurados
CREATE TABLE IF NOT EXISTS pre_configured_quizzes (
  id SERIAL PRIMARY KEY,
  class_id INTEGER REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  topic TEXT NOT NULL,
  question_count INTEGER NOT NULL CHECK (question_count > 0),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela de sessões de quiz das turmas
CREATE TABLE IF NOT EXISTS class_quiz_sessions (
  id SERIAL PRIMARY KEY,
  class_id INTEGER REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  quiz_id INTEGER REFERENCES pre_configured_quizzes(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES auth.users(id) NOT NULL,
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

-- Habilitar RLS nas novas tabelas
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE pre_configured_quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_quiz_sessions ENABLE ROW LEVEL SECURITY;

-- Políticas para user_profiles
CREATE POLICY "Users can view their own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Teachers can view all profiles" ON user_profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.id = auth.uid() 
      AND user_profiles.role = 'teacher'
    )
  );

CREATE POLICY "Users can update their own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Teachers can update user roles" ON user_profiles
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.id = auth.uid() 
      AND user_profiles.role = 'teacher'
    )
  );

CREATE POLICY "Users can insert their own profile" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Políticas para classes
CREATE POLICY "Teachers can view their own classes" ON classes
  FOR SELECT USING (auth.uid() = teacher_id);

CREATE POLICY "Teachers can create their own classes" ON classes
  FOR INSERT WITH CHECK (auth.uid() = teacher_id);

CREATE POLICY "Teachers can update their own classes" ON classes
  FOR UPDATE USING (auth.uid() = teacher_id);

CREATE POLICY "Teachers can delete their own classes" ON classes
  FOR DELETE USING (auth.uid() = teacher_id);

-- Políticas para class_members
CREATE POLICY "Students can view classes they belong to" ON class_members
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students can join classes" ON class_members
  FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Teachers can view members of their classes" ON class_members
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM classes 
      WHERE classes.id = class_members.class_id 
      AND classes.teacher_id = auth.uid()
    )
  );

-- Políticas para pre_configured_quizzes
CREATE POLICY "Teachers can view quizzes of their classes" ON pre_configured_quizzes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM classes 
      WHERE classes.id = pre_configured_quizzes.class_id 
      AND classes.teacher_id = auth.uid()
    )
  );

CREATE POLICY "Students can view quizzes of their classes" ON pre_configured_quizzes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM class_members 
      WHERE class_members.class_id = pre_configured_quizzes.class_id 
      AND class_members.student_id = auth.uid()
    )
  );

CREATE POLICY "Teachers can create quizzes for their classes" ON pre_configured_quizzes
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM classes 
      WHERE classes.id = pre_configured_quizzes.class_id 
      AND classes.teacher_id = auth.uid()
    )
  );

CREATE POLICY "Teachers can update quizzes of their classes" ON pre_configured_quizzes
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM classes 
      WHERE classes.id = pre_configured_quizzes.class_id 
      AND classes.teacher_id = auth.uid()
    )
  );

CREATE POLICY "Teachers can delete quizzes of their classes" ON pre_configured_quizzes
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM classes 
      WHERE classes.id = pre_configured_quizzes.class_id 
      AND classes.teacher_id = auth.uid()
    )
  );

-- Políticas para class_quiz_sessions
CREATE POLICY "Students can view their own quiz sessions" ON class_quiz_sessions
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students can create their own quiz sessions" ON class_quiz_sessions
  FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Teachers can view quiz sessions of their classes" ON class_quiz_sessions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM classes 
      WHERE classes.id = class_quiz_sessions.class_id 
      AND classes.teacher_id = auth.uid()
    )
  );

-- Políticas para question_bank (atualizadas)
CREATE POLICY "Anyone can view questions" ON question_bank
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert questions" ON question_bank
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update questions" ON question_bank
  FOR UPDATE USING (true);

-- Políticas para quiz_sessions (atualizadas)
CREATE POLICY "Anyone can view quiz sessions" ON quiz_sessions
  FOR SELECT USING (true);

CREATE POLICY "Anyone can insert quiz sessions" ON quiz_sessions
  FOR INSERT WITH CHECK (true);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON classes(teacher_id);
CREATE INDEX IF NOT EXISTS idx_classes_code ON classes(code);
CREATE INDEX IF NOT EXISTS idx_class_members_class_id ON class_members(class_id);
CREATE INDEX IF NOT EXISTS idx_class_members_student_id ON class_members(student_id);
CREATE INDEX IF NOT EXISTS idx_pre_configured_quizzes_class_id ON pre_configured_quizzes(class_id);
CREATE INDEX IF NOT EXISTS idx_class_quiz_sessions_class_id ON class_quiz_sessions(class_id);
CREATE INDEX IF NOT EXISTS idx_class_quiz_sessions_student_id ON class_quiz_sessions(student_id);
CREATE INDEX IF NOT EXISTS idx_class_quiz_sessions_quiz_id ON class_quiz_sessions(quiz_id);

-- Função para criar perfil de usuário automaticamente
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para criar perfil automaticamente
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Função para gerar código único da turma
CREATE OR REPLACE FUNCTION generate_class_code()
RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..6 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  END LOOP;
  
  -- Verificar se o código já existe
  WHILE EXISTS (SELECT 1 FROM classes WHERE code = result) LOOP
    result := '';
    FOR i IN 1..6 LOOP
      result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
    END LOOP;
  END LOOP;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Trigger para gerar código automaticamente
CREATE OR REPLACE FUNCTION set_class_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.code IS NULL OR NEW.code = '' THEN
    NEW.code := generate_class_code();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_class_code_trigger ON classes;
CREATE TRIGGER set_class_code_trigger
  BEFORE INSERT ON classes
  FOR EACH ROW EXECUTE FUNCTION set_class_code();
