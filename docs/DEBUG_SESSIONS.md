# 🔍 Debug - Sessões Não Aparecem

## Problema
A aba "Sessões" está mostrando "Nenhuma sessão encontrada" mesmo quando deveria haver sessões de quiz.

## 🔧 Soluções para Testar

### 1. **Verificar Logs no Console**
1. Abra o DevTools (F12)
2. Vá para a aba "Console"
3. Acesse a aba "Sessões" no painel do professor
4. Verifique os logs que começam com:
   - "Buscando sessões para professor:"
   - "Todas as sessões (debug):"
   - "Turmas do professor:"
   - "Sessões filtradas:"

### 2. **Verificar Dados no Supabase**
1. Acesse o Supabase Dashboard
2. Vá para "Table Editor"
3. Verifique as tabelas:
   - `class_quiz_sessions` - deve ter sessões
   - `classes` - deve ter turmas do professor
   - `user_profiles` - deve ter o perfil do professor

### 3. **Criar Dados de Teste**
Se não houver dados, execute este SQL no Supabase SQL Editor:

```sql
-- 1. Verificar se há dados
SELECT COUNT(*) as total_sessions FROM class_quiz_sessions;
SELECT COUNT(*) as total_classes FROM classes;
SELECT COUNT(*) as total_users FROM user_profiles;

-- 2. Ver usuário atual
SELECT * FROM user_profiles WHERE role = 'teacher' LIMIT 1;

-- 3. Se não houver dados, criar dados de exemplo
-- (Execute apenas se as contagens acima forem 0)

-- Criar uma turma de exemplo (substitua o teacher_id pelo seu ID)
INSERT INTO classes (teacher_id, name, code, description) 
VALUES (
  (SELECT id FROM user_profiles WHERE role = 'teacher' LIMIT 1),
  'Turma de Exemplo',
  'EXEMPLO',
  'Turma para testes'
);

-- Criar uma sessão de exemplo
INSERT INTO class_quiz_sessions (
  class_id, 
  student_id, 
  student_name, 
  topic, 
  start_time, 
  end_time, 
  total_questions, 
  correct_answers, 
  score, 
  proficiency_level, 
  questions
) VALUES (
  (SELECT id FROM classes WHERE code = 'EXEMPLO'),
  '00000000-0000-0000-0000-000000000001',
  'Aluno Exemplo',
  'Matemática Básica',
  NOW(),
  NOW() + INTERVAL '30 minutes',
  3,
  2,
  66.67,
  'intermediate',
  '[
    {
      "id": 1,
      "question": "Quanto é 2 + 2?",
      "options": ["3", "4", "5", "6"],
      "correct_answer": 1,
      "user_answer": 1,
      "is_correct": true,
      "difficulty": "easy"
    },
    {
      "id": 2,
      "question": "Quanto é 5 × 3?",
      "options": ["15", "12", "18", "20"],
      "correct_answer": 0,
      "user_answer": 1,
      "is_correct": false,
      "difficulty": "medium"
    },
    {
      "id": 3,
      "question": "Quanto é 10 ÷ 2?",
      "options": ["3", "4", "5", "6"],
      "correct_answer": 2,
      "user_answer": 2,
      "is_correct": true,
      "difficulty": "easy"
    }
  ]'::jsonb
);
```

### 4. **Testar o Fluxo Completo**
1. **Criar uma turma** no painel do professor
2. **Criar um quiz pré-configurado** para essa turma
3. **Fazer login como aluno** (criar conta de aluno)
4. **Entrar na turma** usando o código
5. **Fazer um quiz** completo
6. **Voltar ao painel do professor** e verificar a aba "Sessões"

### 5. **Verificar Políticas RLS**
Se ainda não funcionar, pode ser problema de RLS. Execute:

```sql
-- Verificar políticas RLS
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('class_quiz_sessions', 'classes', 'user_profiles');

-- Temporariamente desabilitar RLS para teste (CUIDADO!)
-- ALTER TABLE class_quiz_sessions DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE classes DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE user_profiles DISABLE ROW LEVEL SECURITY;
```

## 🎯 Próximos Passos

1. **Execute os testes acima**
2. **Verifique os logs no console**
3. **Reporte o que encontrou** para que eu possa ajudar a resolver

## 📝 Logs Esperados

Se tudo estiver funcionando, você deve ver no console:
```
Buscando sessões para professor: [seu-user-id]
Todas as sessões (debug): [array com sessões]
Turmas do professor: [array com turmas]
Sessões filtradas: [array com sessões filtradas]
```

Se algum desses logs mostrar erro ou array vazio, sabemos onde está o problema!
