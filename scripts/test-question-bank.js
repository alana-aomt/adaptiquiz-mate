import { createClient } from '@supabase/supabase-js';

// Configuração do Supabase
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Configuração do Supabase não encontrada. Verifique as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testQuestionBank() {
  console.log('Testando conexão com o banco de questões...');
  
  try {
    // Verificar se a tabela existe
    console.log('1. Verificando se a tabela question_bank existe...');
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .eq('table_name', 'question_bank');
    
    if (tablesError) {
      console.error('Erro ao verificar tabelas:', tablesError);
    } else {
      console.log('Tabelas encontradas:', tables);
    }

    // Tentar buscar questões
    console.log('2. Tentando buscar questões...');
    const { data: questions, error: questionsError } = await supabase
      .from('question_bank')
      .select('*')
      .limit(5);
    
    if (questionsError) {
      console.error('Erro ao buscar questões:', questionsError);
    } else {
      console.log('Questões encontradas:', questions?.length || 0);
      if (questions && questions.length > 0) {
        console.log('Primeira questão:', questions[0]);
      }
    }

    // Verificar estrutura da tabela
    console.log('3. Verificando estrutura da tabela...');
    const { data: columns, error: columnsError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type')
      .eq('table_name', 'question_bank')
      .eq('table_schema', 'public');
    
    if (columnsError) {
      console.error('Erro ao verificar colunas:', columnsError);
    } else {
      console.log('Colunas da tabela question_bank:', columns);
    }

  } catch (error) {
    console.error('Erro geral:', error);
  }
}

testQuestionBank();
