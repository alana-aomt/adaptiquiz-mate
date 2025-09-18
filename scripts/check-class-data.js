import { createClient } from '@supabase/supabase-js';

// Configuração do Supabase
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Configuração do Supabase não encontrada. Verifique as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkClassData() {
  console.log('Verificando dados das turmas...');
  
  try {
    // Verificar turmas
    console.log('1. Verificando turmas...');
    const { data: classes, error: classesError } = await supabase
      .from('classes')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (classesError) {
      console.error('Erro ao buscar turmas:', classesError);
    } else {
      console.log(`Turmas encontradas: ${classes?.length || 0}`);
      if (classes && classes.length > 0) {
        console.log('Primeira turma:', classes[0]);
      }
    }

    // Verificar membros das turmas
    console.log('2. Verificando membros das turmas...');
    const { data: members, error: membersError } = await supabase
      .from('class_members')
      .select('*')
      .order('joined_at', { ascending: false });
    
    if (membersError) {
      console.error('Erro ao buscar membros:', membersError);
    } else {
      console.log(`Membros encontrados: ${members?.length || 0}`);
      if (members && members.length > 0) {
        console.log('Primeiro membro:', members[0]);
      }
    }

    // Verificar quizzes das turmas
    console.log('3. Verificando quizzes das turmas...');
    const { data: quizzes, error: quizzesError } = await supabase
      .from('pre_configured_quizzes')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (quizzesError) {
      console.error('Erro ao buscar quizzes:', quizzesError);
    } else {
      console.log(`Quizzes encontrados: ${quizzes?.length || 0}`);
      if (quizzes && quizzes.length > 0) {
        console.log('Primeiro quiz:', quizzes[0]);
      }
    }

    // Verificar contagens por turma
    if (classes && classes.length > 0) {
      console.log('4. Verificando contagens por turma...');
      for (const classItem of classes.slice(0, 3)) { // Verificar apenas as primeiras 3
        console.log(`\nTurma: ${classItem.name} (ID: ${classItem.id})`);
        
        // Contar membros
        const { data: classMembers, error: membersError } = await supabase
          .from('class_members')
          .select('id')
          .eq('class_id', classItem.id);
        
        console.log(`  Membros: ${membersError ? 'Erro' : (classMembers?.length || 0)}`);
        
        // Contar quizzes
        const { data: classQuizzes, error: quizzesError } = await supabase
          .from('pre_configured_quizzes')
          .select('id')
          .eq('class_id', classItem.id);
        
        console.log(`  Quizzes: ${quizzesError ? 'Erro' : (classQuizzes?.length || 0)}`);
      }
    }

  } catch (error) {
    console.error('Erro geral:', error);
  }
}

checkClassData();
