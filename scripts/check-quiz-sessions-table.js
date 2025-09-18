import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variáveis de ambiente do Supabase não encontradas');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkQuizSessionsTable() {
  console.log('🔍 Verificando tabela quiz_sessions...');
  
  try {
    // Tentar buscar dados da tabela
    const { data, error } = await supabase
      .from('quiz_sessions')
      .select('*')
      .limit(1);

    if (error) {
      console.error('❌ Erro ao acessar tabela quiz_sessions:', error);
      console.error('Código do erro:', error.code);
      console.error('Mensagem:', error.message);
      console.error('Detalhes:', error.details);
      console.error('Hint:', error.hint);
    } else {
      console.log('✅ Tabela quiz_sessions acessível');
      console.log('📊 Dados encontrados:', data?.length || 0);
    }

    // Tentar inserir um registro de teste
    console.log('🧪 Testando inserção de dados...');
    const testSession = {
      student_id: 'test-user-123',
      student_name: 'Usuário Teste',
      topic: 'Teste',
      start_time: new Date().toISOString(),
      end_time: new Date().toISOString(),
      total_questions: 1,
      correct_answers: 1,
      score: 100,
      proficiency_level: 'Iniciante',
      questions: []
    };

    const { data: insertData, error: insertError } = await supabase
      .from('quiz_sessions')
      .insert([testSession])
      .select()
      .single();

    if (insertError) {
      console.error('❌ Erro ao inserir registro de teste:', insertError);
    } else {
      console.log('✅ Inserção de teste bem-sucedida:', insertData);
      
      // Limpar o registro de teste
      await supabase
        .from('quiz_sessions')
        .delete()
        .eq('id', insertData.id);
      console.log('🧹 Registro de teste removido');
    }

  } catch (error) {
    console.error('❌ Erro geral:', error);
  }
}

checkQuizSessionsTable();
