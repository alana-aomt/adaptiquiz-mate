import { createClient } from '@supabase/supabase-js';

// Configuração do Supabase
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Configuração do Supabase não encontrada.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

function generateClassCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function testClassCreation() {
  console.log('Testando criação de turma com código...');
  
  try {
    const class_code = generateClassCode();
    console.log(`Código gerado: ${class_code}`);
    
    const { data, error } = await supabase
      .from('classes')
      .insert({
        teacher_id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Teste - Turma com Código',
        class_code: class_code,
        description: 'Turma de teste para verificar se o código é salvo corretamente.'
      })
      .select()
      .single();

    if (error) {
      console.error('Erro ao criar turma:', error);
      
      // Se o erro for sobre a coluna class_code não existir, vamos tentar sem ela
      if (error.message.includes('class_code')) {
        console.log('Tentando criar turma sem class_code...');
        const { data: data2, error: error2 } = await supabase
          .from('classes')
          .insert({
            teacher_id: '123e4567-e89b-12d3-a456-426614174000',
            name: 'Teste - Turma sem Código',
            description: 'Turma de teste sem código.'
          })
          .select()
          .single();
          
        if (error2) {
          console.error('Erro ao criar turma sem código:', error2);
        } else {
          console.log('Turma criada sem código:', data2);
        }
      }
    } else {
      console.log('Turma criada com sucesso:', data);
    }

  } catch (error) {
    console.error('Erro geral:', error);
  }
}

testClassCreation();
