import { createClient } from '@supabase/supabase-js';

// Configuração do Supabase
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Configuração do Supabase não encontrada.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createSampleData() {
  console.log('Criando dados de exemplo...');
  
  try {
    // Criar uma turma de exemplo
    console.log('1. Criando turma de exemplo...');
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .insert({
        teacher_id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'ECP - Sistemas Operacionais (2025.2)',
        description: 'Disciplina oferecida pelo Curso de Engenharia da Computação da UFMA.'
      })
      .select()
      .single();
    
    if (classError) {
      console.error('Erro ao criar turma:', classError);
      return;
    }
    
    console.log('Turma criada:', classData);
    const classId = classData.id;

    // Criar alguns membros da turma
    console.log('2. Criando membros da turma...');
    const members = [
      { student_id: '223e4567-e89b-12d3-a456-426614174001', student_name: 'João Silva' },
      { student_id: '323e4567-e89b-12d3-a456-426614174002', student_name: 'Maria Santos' },
      { student_id: '423e4567-e89b-12d3-a456-426614174003', student_name: 'Pedro Oliveira' }
    ];

    for (const member of members) {
      const { data: memberData, error: memberError } = await supabase
        .from('class_members')
        .insert({
          class_id: classId,
          student_id: member.student_id,
          student_name: member.student_name
        })
        .select()
        .single();
      
      if (memberError) {
        console.error('Erro ao criar membro:', memberError);
      } else {
        console.log('Membro criado:', memberData);
      }
    }

    // Criar alguns quizzes da turma
    console.log('3. Criando quizzes da turma...');
    const quizzes = [
      {
        title: 'Quiz 1: Processos e Threads',
        topic: 'Sistemas Operacionais',
        question_count: 5,
        difficulty: 'medium',
        is_active: true,
        status: 'active'
      },
      {
        title: 'Quiz 2: Gerenciamento de Memória',
        topic: 'Sistemas Operacionais',
        question_count: 8,
        difficulty: 'hard',
        is_active: true,
        status: 'active'
      }
    ];

    for (const quiz of quizzes) {
      const { data: quizData, error: quizError } = await supabase
        .from('pre_configured_quizzes')
        .insert({
          class_id: classId,
          title: quiz.title,
          topic: quiz.topic,
          question_count: quiz.question_count,
          difficulty: quiz.difficulty,
          is_active: quiz.is_active,
          status: quiz.status
        })
        .select()
        .single();
      
      if (quizError) {
        console.error('Erro ao criar quiz:', quizError);
      } else {
        console.log('Quiz criado:', quizData);
      }
    }

    console.log('Dados de exemplo criados com sucesso!');
    console.log(`Turma ID: ${classId}`);
    console.log('Membros: 3');
    console.log('Quizzes: 2');

  } catch (error) {
    console.error('Erro geral:', error);
  }
}

createSampleData();
