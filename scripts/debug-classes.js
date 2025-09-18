import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rddnnknckrclfuxqvlat.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJkZG5ua25ja3JjbGZ1eHF2bGF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQzNzc1MjUsImV4cCI6MjA0OTk1MzUyNX0.C6Vhj3cKU2h0MElU-gUcX6FxGNBhBTsj0vmnbRJL9qw';

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugClasses() {
  console.log('🔍 Investigando o problema de código da turma inválido...\n');

  try {
    // 1. Verificar todas as turmas no banco
    console.log('1. Verificando turmas existentes:');
    const { data: classes, error: classesError } = await supabase
      .from('classes')
      .select('*');

    if (classesError) {
      console.error('❌ Erro ao buscar turmas:', classesError);
      return;
    }

    if (!classes || classes.length === 0) {
      console.log('⚠️  PROBLEMA ENCONTRADO: Não há turmas criadas no banco de dados!');
      console.log('📝 Solução: Primeiro você precisa criar uma turma como professor.\n');
      
      // Mostrar como criar uma turma
      console.log('💡 Como resolver:');
      console.log('1. Faça login como professor');
      console.log('2. Vá para o Dashboard do Professor');
      console.log('3. Clique em "Criar Nova Turma"');
      console.log('4. Após criar, o código será gerado automaticamente');
      console.log('5. Use esse código para entrar na turma como estudante\n');
      
      // Tentar criar uma turma de teste
      console.log('🧪 Criando turma de teste...');
      
      // Gerar código
      function generateClassCode() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code = '';
        for (let i = 0; i < 6; i++) {
          code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
      }
      
      const testCode = generateClassCode();
      const { data: newClass, error: createError } = await supabase
        .from('classes')
        .insert({
          name: 'Turma de Teste',
          description: 'Turma criada automaticamente para teste',
          code: testCode,
          teacher_id: 'test-teacher-id'
        })
        .select()
        .single();

      if (createError) {
        console.error('❌ Erro ao criar turma de teste:', createError);
        
        // Verificar se é problema de schema
        console.log('\n🔍 Verificando schema da tabela classes...');
        const { data: schema, error: schemaError } = await supabase
          .from('classes')
          .select()
          .limit(0);
          
        if (schemaError) {
          console.error('❌ Erro de schema:', schemaError);
          console.log('🛠️  Execute o arquivo supabase-schema-auth.sql no Supabase para criar as tabelas');
        }
      } else {
        console.log('✅ Turma de teste criada com sucesso!');
        console.log(`📋 Código da turma de teste: ${testCode}`);
        console.log('🧪 Agora você pode testar com este código');
      }
      
    } else {
      console.log(`✅ Encontradas ${classes.length} turma(s):`);
      classes.forEach((cls, index) => {
        console.log(`${index + 1}. Nome: "${cls.name}"`);
        console.log(`   Código: ${cls.code}`);
        console.log(`   Professor: ${cls.teacher_id}`);
        console.log(`   Criada em: ${new Date(cls.created_at).toLocaleDateString('pt-BR')}`);
        console.log('');
      });
      
      // Testar busca por código
      console.log('2. Testando busca por código da primeira turma:');
      const testCode = classes[0].code;
      
      const { data: foundClass, error: searchError } = await supabase
        .from('classes')
        .select('*')
        .eq('code', testCode)
        .single();
        
      if (searchError) {
        console.error('❌ Erro ao buscar turma por código:', searchError);
      } else {
        console.log(`✅ Turma encontrada pelo código "${testCode}":`, foundClass.name);
      }
    }

  } catch (error) {
    console.error('❌ Erro geral:', error);
  }
}

debugClasses();