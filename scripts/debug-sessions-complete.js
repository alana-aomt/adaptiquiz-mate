import { createClient } from '@supabase/supabase-js';

// Configuração do Supabase
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://pqxnpeskpkipxqxyttlj.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBxeG5wZXNrcGtpcHF4eXR0bGoiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTczNzI5NzQ4MCwiZXhwIjoyMDUyODczNDgwfQ.8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8Q';

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugSessions() {
  console.log('🔍 Verificando todas as sessões no banco...\n');

  try {
    // 1. Verificar sessões normais
    console.log('📊 SESSÕES NORMAIS (quiz_sessions):');
    const { data: normalSessions, error: normalError } = await supabase
      .from('quiz_sessions')
      .select('*')
      .order('created_at', { ascending: false });

    if (normalError) {
      console.error('❌ Erro ao buscar sessões normais:', normalError);
    } else {
      console.log(`✅ Encontradas ${normalSessions?.length || 0} sessões normais`);
      if (normalSessions && normalSessions.length > 0) {
        console.log('📋 Primeiras 3 sessões normais:');
        normalSessions.slice(0, 3).forEach((session, index) => {
          console.log(`  ${index + 1}. ID: ${session.id}, Tópico: "${session.topic}", Aluno: ${session.student_name}`);
        });
      }
    }

    console.log('\n📊 SESSÕES DE TURMA (class_quiz_sessions):');
    const { data: classSessions, error: classError } = await supabase
      .from('class_quiz_sessions')
      .select(`
        *,
        classes!inner(id, name)
      `)
      .order('created_at', { ascending: false });

    if (classError) {
      console.error('❌ Erro ao buscar sessões de turma:', classError);
    } else {
      console.log(`✅ Encontradas ${classSessions?.length || 0} sessões de turma`);
      if (classSessions && classSessions.length > 0) {
        console.log('📋 Primeiras 3 sessões de turma:');
        classSessions.slice(0, 3).forEach((session, index) => {
          console.log(`  ${index + 1}. ID: ${session.id}, Tópico: "${session.topic}", Aluno: ${session.student_name}, Turma: ${session.classes?.name}`);
        });
      }
    }

    // 2. Verificar tópicos únicos
    console.log('\n📊 ANÁLISE DE TÓPICOS:');
    const allSessions = [
      ...(normalSessions || []),
      ...(classSessions || [])
    ];

    const topics = allSessions.map(s => s.topic).filter(Boolean);
    const uniqueTopics = [...new Set(topics)];
    
    console.log(`✅ Total de sessões: ${allSessions.length}`);
    console.log(`✅ Tópicos únicos encontrados: ${uniqueTopics.length}`);
    console.log('📋 Lista de tópicos únicos:');
    uniqueTopics.forEach((topic, index) => {
      const count = topics.filter(t => t === topic).length;
      console.log(`  ${index + 1}. "${topic}" (${count} sessões)`);
    });

    // 3. Verificar por usuário específico
    console.log('\n📊 VERIFICAÇÃO POR USUÁRIO:');
    const { data: users, error: usersError } = await supabase.auth.admin.listUsers();
    
    if (!usersError && users.data && users.data.length > 0) {
      const firstUser = users.data[0];
      console.log(`👤 Testando com usuário: ${firstUser.email} (ID: ${firstUser.id})`);
      
      // Buscar sessões deste usuário
      const { data: userNormalSessions } = await supabase
        .from('quiz_sessions')
        .select('*')
        .eq('student_id', firstUser.id);

      const { data: userClassSessions } = await supabase
        .from('class_quiz_sessions')
        .select('*')
        .eq('student_id', firstUser.id);

      console.log(`  - Sessões normais: ${userNormalSessions?.length || 0}`);
      console.log(`  - Sessões de turma: ${userClassSessions?.length || 0}`);
      
      const userTopics = [
        ...(userNormalSessions || []).map(s => s.topic),
        ...(userClassSessions || []).map(s => s.topic)
      ].filter(Boolean);
      
      const userUniqueTopics = [...new Set(userTopics)];
      console.log(`  - Tópicos únicos do usuário: ${userUniqueTopics.length}`);
      console.log(`  - Tópicos: ${userUniqueTopics.join(', ')}`);
    }

  } catch (error) {
    console.error('❌ Erro geral:', error);
  }
}

// Executar o debug
debugSessions().then(() => {
  console.log('\n✅ Debug concluído!');
  process.exit(0);
}).catch(error => {
  console.error('❌ Erro ao executar debug:', error);
  process.exit(1);
});
