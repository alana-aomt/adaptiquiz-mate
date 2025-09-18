import { createClient } from '@supabase/supabase-js';

// Configuração do Supabase
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Configuração do Supabase não encontrada.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function addClassCodeColumn() {
  console.log('Adicionando coluna class_code à tabela classes...');
  
  try {
    // Tentar adicionar a coluna class_code
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: `
        ALTER TABLE classes 
        ADD COLUMN IF NOT EXISTS class_code VARCHAR(10) UNIQUE;
      `
    });

    if (error) {
      console.error('Erro ao adicionar coluna:', error);
      return;
    }

    console.log('Coluna class_code adicionada com sucesso!');

    // Agora vamos gerar códigos para turmas existentes
    const { data: classes, error: classesError } = await supabase
      .from('classes')
      .select('id, name')
      .is('class_code', null);

    if (classesError) {
      console.error('Erro ao buscar turmas:', classesError);
      return;
    }

    if (classes && classes.length > 0) {
      console.log(`Encontradas ${classes.length} turmas sem código. Gerando códigos...`);
      
      for (const classItem of classes) {
        // Gerar código único baseado no nome e ID
        const code = generateClassCode(classItem.name, classItem.id);
        
        const { error: updateError } = await supabase
          .from('classes')
          .update({ class_code: code })
          .eq('id', classItem.id);

        if (updateError) {
          console.error(`Erro ao atualizar turma ${classItem.id}:`, updateError);
        } else {
          console.log(`Código ${code} gerado para turma: ${classItem.name}`);
        }
      }
    } else {
      console.log('Nenhuma turma encontrada para atualizar.');
    }

  } catch (error) {
    console.error('Erro geral:', error);
  }
}

function generateClassCode(name, id) {
  // Extrair palavras-chave do nome
  const words = name.split(' ').filter(word => 
    word.length > 2 && 
    !word.match(/^\d+$/) && 
    !word.includes('(') && 
    !word.includes(')')
  );
  
  // Pegar as primeiras letras das palavras
  const initials = words.slice(0, 3).map(word => word[0].toUpperCase()).join('');
  
  // Adicionar últimos 4 dígitos do ID
  const idSuffix = id.toString().slice(-4);
  
  return `${initials}${idSuffix}`;
}

addClassCodeColumn();
