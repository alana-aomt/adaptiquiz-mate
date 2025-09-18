// Script para testar criação de turma
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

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

async function testCreateClass() {
  console.log('🧪 Testando criação de turma...');
  
  try {
    // Primeiro, vamos ver se há usuários no banco
    console.log('\n👥 Verificando usuários:');
    const { data: users, error: usersError } = await supabase
      .from('user_profiles')
      .select('*');
    
    if (usersError) {
      console.error('❌ Erro ao buscar usuários:', usersError);
      return;
    }
    
    console.log('✅ Usuários encontrados:', users.length);
    users.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.name} (${user.email}) - Role: ${user.role}`);
    });
    
    // Encontrar um professor
    const teacher = users.find(u => u.role === 'teacher');
    if (!teacher) {
      console.log('❌ Nenhum professor encontrado. Criando um...');
      
      // Criar um usuário professor de teste
      const { data: newUser, error: newUserError } = await supabase
        .from('user_profiles')
        .insert({
          id: 'test-teacher-' + Date.now(),
          email: 'professor@teste.com',
          name: 'Professor Teste',
          role: 'teacher'
        })
        .select()
        .single();
      
      if (newUserError) {
        console.error('❌ Erro ao criar professor:', newUserError);
        return;
      }
      
      console.log('✅ Professor criado:', newUser);
      teacher = newUser;
    }
    
    // Criar uma turma de teste
    const code = generateClassCode();
    console.log(`\n🏫 Criando turma com código: ${code}`);
    
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .insert({
        teacher_id: teacher.id,
        name: 'Turma de Teste',
        code: code,
        description: 'Turma criada para teste'
      })
      .select()
      .single();
    
    if (classError) {
      console.error('❌ Erro ao criar turma:', classError);
    } else {
      console.log('✅ Turma criada com sucesso:', classData);
      
      // Testar busca pela turma criada
      console.log(`\n🔍 Testando busca pela turma criada: ${code}`);
      const { data: foundClass, error: findError } = await supabase
        .from('classes')
        .select('*')
        .eq('code', code)
        .single();
      
      if (findError) {
        console.error('❌ Erro ao buscar turma criada:', findError);
      } else {
        console.log('✅ Turma encontrada:', foundClass);
      }
    }
    
  } catch (error) {
    console.error('❌ Erro geral:', error);
  }
}

testCreateClass();
