# 🔧 Correção: Opções das Questões Não Aparecem

## 🎯 Problema Identificado

As opções das questões não estavam sendo salvas corretamente na tabela `class_quiz_sessions`. O problema era que apenas informações básicas das respostas eram salvas, mas **as opções das questões não eram incluídas**.

## ✅ Correção Implementada

### 1. **Código Corrigido**
- **Arquivo:** `src/components/Quiz.tsx`
- **Linha:** 284-296
- **Mudança:** Agora salva as opções completas das questões na sessão

### 2. **Estrutura de Dados Corrigida**
```typescript
// ANTES (incompleto):
{
  question_id: "q_1",
  question: "Pergunta...",
  selected_answer: 1,
  correct_answer: 0,
  correct: false,
  difficulty: "medium"
}

// DEPOIS (completo):
{
  id: 1,
  question: "Pergunta...",
  options: ["Opção A", "Opção B", "Opção C", "Opção D"], // ✅ AGORA INCLUÍDO
  correct_answer: 0,
  user_answer: 1,
  is_correct: false,
  difficulty: "medium"
}
```

## 🔍 Verificar Dados Existentes

### 1. **Execute no Supabase SQL Editor:**
```sql
-- Verificar se as sessões têm opções
SELECT 
  id,
  student_name,
  topic,
  jsonb_array_length(questions) as num_questions,
  questions->0->>'question' as first_question,
  questions->0->'options' as first_question_options
FROM class_quiz_sessions 
WHERE questions IS NOT NULL
ORDER BY created_at DESC 
LIMIT 3;
```

### 2. **Resultado Esperado:**
- **Sessões novas:** `first_question_options` deve mostrar um array com as opções
- **Sessões antigas:** `first_question_options` pode ser `null` ou vazio

## 🛠️ Soluções

### **Opção 1: Fazer Novos Quizzes (Recomendado)**
1. **Criar uma nova turma** no painel do professor
2. **Criar um novo quiz** pré-configurado
3. **Fazer o quiz como aluno**
4. **Verificar se as opções aparecem** na aba "Sessões"

### **Opção 2: Recuperar Dados do Question Bank**
Se você quiser recuperar as opções das sessões antigas:

```sql
-- ATENÇÃO: Execute apenas se necessário e faça backup primeiro!
-- Este script tenta recuperar opções do question_bank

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
```

## 🧪 Teste a Correção

### 1. **Fazer um Novo Quiz:**
   - Acesse como aluno
   - Entre em uma turma
   - Faça um quiz completo
   - Volte ao painel do professor

### 2. **Verificar na Aba "Sessões":**
   - Clique em "Ver Detalhes" na nova sessão
   - As opções devem aparecer corretamente
   - Deve mostrar: "Resposta Correta" e "Sua Resposta"

## 📊 Status dos Dados

- ✅ **Novos quizzes:** Opções serão salvas corretamente
- ⚠️ **Quizzes antigos:** Podem não ter opções (depende de quando foram feitos)
- ✅ **Question Bank:** Continua funcionando normalmente

## 🎯 Próximos Passos

1. **Teste com um novo quiz** para confirmar que a correção funciona
2. **Se necessário, execute o script de recuperação** para dados antigos
3. **Reporte se ainda há problemas** com as opções

A correção está implementada e novos quizzes devem mostrar as opções corretamente! 🎉
