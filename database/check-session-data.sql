-- Script para verificar dados das sessões
-- Execute no Supabase SQL Editor

-- 1. Verificar estrutura das sessões existentes
SELECT 
  id,
  student_name,
  topic,
  total_questions,
  correct_answers,
  score,
  questions
FROM class_quiz_sessions 
ORDER BY created_at DESC 
LIMIT 5;

-- 2. Verificar se as questões têm opções
SELECT 
  id,
  student_name,
  topic,
  jsonb_array_length(questions) as num_questions,
  questions->0->>'question' as first_question,
  questions->0->'options' as first_question_options,
  questions->0->>'options' as first_question_options_text
FROM class_quiz_sessions 
WHERE questions IS NOT NULL
ORDER BY created_at DESC 
LIMIT 3;

-- 3. Verificar questões no question_bank
SELECT 
  id,
  topic,
  question,
  options,
  correct_answer,
  difficulty
FROM question_bank 
ORDER BY created_at DESC 
LIMIT 5;

-- 4. Se as sessões não têm opções, podemos tentar recuperar do question_bank
-- (Execute apenas se necessário)
/*
UPDATE class_quiz_sessions 
SET questions = (
  SELECT jsonb_agg(
    jsonb_build_object(
      'id', qb.id,
      'question', qb.question,
      'options', qb.options,
      'correct_answer', qb.correct_answer,
      'user_answer', COALESCE(session_q->>'user_answer', '0')::int,
      'is_correct', (COALESCE(session_q->>'user_answer', '0')::int = qb.correct_answer),
      'difficulty', qb.difficulty,
      'time_spent', COALESCE(session_q->>'time_spent', '0')::int
    )
  )
  FROM jsonb_array_elements(questions) as session_q
  JOIN question_bank qb ON qb.question = session_q->>'question'
  WHERE class_quiz_sessions.id = class_quiz_sessions.id
)
WHERE questions IS NOT NULL 
  AND jsonb_array_length(questions) > 0
  AND questions->0->'options' IS NULL;
*/
