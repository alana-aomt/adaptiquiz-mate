// Script para criar dados de teste
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const { randomUUID } = require('crypto');

// Ler variáveis de ambiente do arquivo .env
function loadEnv() {
  try {
    const envContent = fs.readFileSync('.env', 'utf8');
    const env = {};
    envContent.split('\n').forEach(line => {
      const [key, value] = line.split('=');
      if (key && value) {
        env[key.trim()] = value.trim();
      }
    });
    return env;
  } catch (error) {
    console.error('❌ Erro ao ler arquivo .env:', error.message);
    return {};
  }
}

const env = loadEnv();
const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseKey = env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variáveis de ambiente não encontradas');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Função para gerar código da turma
function generateClassCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function createTestData() {
  console.log('🧪 Criando dados de teste...');
  
  try {
    // 1. Criar um professor
    const teacherId = randomUUID();
    console.log('\n👨‍🏫 Criando professor...');
    
    const { data: teacher, error: teacherError } = await supabase
      .from('user_profiles')
      .insert({
        id: teacherId,
        email: 'professor@teste.com',
        name: 'Professor Teste',
        role: 'teacher'
      })
      .select()
      .single();
    
    if (teacherError) {
      console.error('❌ Erro ao criar professor:', teacherError);
      return;
    }
    
    console.log('✅ Professor criado:', teacher);
    
    // 2. Criar uma turma
    const code = generateClassCode();
    console.log(`\n🏫 Criando turma com código: ${code}`);
    
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .insert({
        teacher_id: teacherId,
        name: 'Matemática 2024',
        code: code,
        description: 'Turma de matemática básica'
      })
      .select()
      .single();
    
    if (classError) {
      console.error('❌ Erro ao criar turma:', classError);
      return;
    }
    
    console.log('✅ Turma criada:', classData);
    
    // 3. Criar um aluno
    const studentId = randomUUID();
    console.log('\n👨‍🎓 Criando aluno...');
    
    const { data: student, error: studentError } = await supabase
      .from('user_profiles')
      .insert({
        id: studentId,
        email: 'aluno@teste.com',
        name: 'Aluno Teste',
        role: 'student'
      })
      .select()
      .single();
    
    if (studentError) {
      console.error('❌ Erro ao criar aluno:', studentError);
      return;
    }
    
    console.log('✅ Aluno criado:', student);
    
    // 4. Adicionar aluno à turma
    console.log('\n👥 Adicionando aluno à turma...');
    
    const { data: member, error: memberError } = await supabase
      .from('class_members')
      .insert({
        class_id: classData.id,
        student_id: studentId,
        student_name: 'Aluno Teste'
      })
      .select()
      .single();
    
    if (memberError) {
      console.error('❌ Erro ao adicionar aluno à turma:', memberError);
      return;
    }
    
    console.log('✅ Aluno adicionado à turma:', member);
    
    // 5. Testar busca pela turma
    console.log(`\n🔍 Testando busca pela turma: ${code}`);
    const { data: foundClass, error: findError } = await supabase
      .from('classes')
      .select('*')
      .eq('code', code)
      .single();
    
    if (findError) {
      console.error('❌ Erro ao buscar turma:', findError);
    } else {
      console.log('✅ Turma encontrada:', foundClass);
    }
    
    console.log('\n🎉 Dados de teste criados com sucesso!');
    console.log(`📋 Código da turma: ${code}`);
    console.log('👨‍🏫 Professor: professor@teste.com');
    console.log('👨‍🎓 Aluno: aluno@teste.com');
    
  } catch (error) {
    console.error('❌ Erro geral:', error);
  }
}

createTestData();
