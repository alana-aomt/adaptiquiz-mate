// Script para debug das sessões
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://your-project.supabase.co'; // Substitua pela sua URL
const supabaseKey = 'your-anon-key'; // Substitua pela sua chave

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugSessions() {
  console.log('=== DEBUG SESSÕES ===');
  
  // 1. Verificar se há sessões na tabela
  console.log('\n1. Verificando todas as sessões...');
  const { data: allSessions, error: allError } = await supabase
    .from('class_quiz_sessions')
    .select('*')
    .limit(10);
  
  console.log('Sessões encontradas:', allSessions?.length || 0);
  console.log('Erro:', allError);
  if (allSessions && allSessions.length > 0) {
    console.log('Primeira sessão:', allSessions[0]);
  }

  // 2. Verificar turmas
  console.log('\n2. Verificando turmas...');
  const { data: classes, error: classesError } = await supabase
    .from('classes')
    .select('*')
    .limit(10);
  
  console.log('Turmas encontradas:', classes?.length || 0);
  console.log('Erro:', classesError);
  if (classes && classes.length > 0) {
    console.log('Primeira turma:', classes[0]);
  }

  // 3. Verificar usuários
  console.log('\n3. Verificando usuários...');
  const { data: users, error: usersError } = await supabase
    .from('user_profiles')
    .select('*')
    .limit(10);
  
  console.log('Usuários encontrados:', users?.length || 0);
  console.log('Erro:', usersError);
  if (users && users.length > 0) {
    console.log('Primeiro usuário:', users[0]);
  }

  // 4. Criar dados de exemplo se não houver
  if (!allSessions || allSessions.length === 0) {
    console.log('\n4. Criando dados de exemplo...');
    
    // Primeiro, criar um usuário professor se não existir
    if (!users || users.length === 0) {
      console.log('Criando usuário professor de exemplo...');
      const { data: authUser, error: authError } = await supabase.auth.signUp({
        email: 'professor@exemplo.com',
        password: '123456',
        options: {
          data: {
            name: 'Professor Exemplo'
          }
        }
      });
      
      if (authUser.user) {
        const { error: profileError } = await supabase
          .from('user_profiles')
          .insert({
            id: authUser.user.id,
            email: 'professor@exemplo.com',
            name: 'Professor Exemplo',
            role: 'teacher'
          });
        
        if (profileError) {
          console.log('Erro ao criar perfil:', profileError);
        } else {
          console.log('Usuário professor criado com sucesso');
        }
      }
    }

    // Criar uma turma de exemplo
    const teacherId = users?.[0]?.id || '00000000-0000-0000-0000-000000000000';
    console.log('Criando turma de exemplo...');
    const { data: newClass, error: classError } = await supabase
      .from('classes')
      .insert({
        teacher_id: teacherId,
        name: 'Turma de Exemplo',
        code: 'EXEMPLO',
        description: 'Turma para testes'
      })
      .select()
      .single();
    
    if (classError) {
      console.log('Erro ao criar turma:', classError);
    } else {
      console.log('Turma criada:', newClass);
      
      // Criar uma sessão de exemplo
      console.log('Criando sessão de exemplo...');
      const { data: newSession, error: sessionError } = await supabase
        .from('class_quiz_sessions')
        .insert({
          class_id: newClass.id,
          quiz_id: 1,
          student_id: '00000000-0000-0000-0000-000000000001',
          student_name: 'Aluno Exemplo',
          topic: 'Matemática Básica',
          start_time: new Date().toISOString(),
          end_time: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
          total_questions: 3,
          correct_answers: 2,
          score: 66.67,
          proficiency_level: 'intermediate',
          questions: [
            {
              id: 1,
              question: 'Quanto é 2 + 2?',
              options: ['3', '4', '5', '6'],
              correct_answer: 1,
              user_answer: 1,
              is_correct: true,
              difficulty: 'easy'
            },
            {
              id: 2,
              question: 'Quanto é 5 × 3?',
              options: ['15', '12', '18', '20'],
              correct_answer: 0,
              user_answer: 1,
              is_correct: false,
              difficulty: 'medium'
            },
            {
              id: 3,
              question: 'Quanto é 10 ÷ 2?',
              options: ['3', '4', '5', '6'],
              correct_answer: 2,
              user_answer: 2,
              is_correct: true,
              difficulty: 'easy'
            }
          ]
        })
        .select()
        .single();
      
      if (sessionError) {
        console.log('Erro ao criar sessão:', sessionError);
      } else {
        console.log('Sessão criada:', newSession);
      }
    }
  }
}

debugSessions().catch(console.error);
