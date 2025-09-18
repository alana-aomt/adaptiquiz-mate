// Script para debug de turmas
// Execute com: node debug-class.js

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Carregar variáveis de ambiente
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variáveis de ambiente não encontradas');
  console.log('VITE_SUPABASE_URL:', supabaseUrl);
  console.log('VITE_SUPABASE_ANON_KEY:', supabaseKey ? 'Definida' : 'Não definida');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugClass() {
  const codeToTest = 'IWBQCN';
  
  console.log('🔍 Testando código:', codeToTest);
  
  try {
    // 1. Listar todas as turmas
    console.log('\n📋 Listando todas as turmas:');
    const { data: allClasses, error: allError } = await supabase
      .from('classes')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (allError) {
      console.error('❌ Erro ao listar turmas:', allError);
    } else {
      console.log('✅ Turmas encontradas:', allClasses.length);
      allClasses.forEach((cls, index) => {
        console.log(`  ${index + 1}. ${cls.name} - Código: ${cls.code} - ID: ${cls.id}`);
      });
    }
    
    // 2. Buscar turma específica
    console.log(`\n🔍 Buscando turma com código: ${codeToTest}`);
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .select('*')
      .eq('code', codeToTest)
      .single();
    
    if (classError) {
      console.error('❌ Erro ao buscar turma:', classError);
      console.log('Tipo do erro:', classError.code);
      console.log('Mensagem:', classError.message);
    } else if (classData) {
      console.log('✅ Turma encontrada:', classData);
    } else {
      console.log('❌ Turma não encontrada');
    }
    
    // 3. Testar com case insensitive
    console.log(`\n🔍 Testando busca case insensitive: ${codeToTest.toLowerCase()}`);
    const { data: classDataLower, error: classErrorLower } = await supabase
      .from('classes')
      .select('*')
      .ilike('code', codeToTest.toLowerCase())
      .single();
    
    if (classErrorLower) {
      console.error('❌ Erro na busca case insensitive:', classErrorLower);
    } else if (classDataLower) {
      console.log('✅ Turma encontrada (case insensitive):', classDataLower);
    } else {
      console.log('❌ Turma não encontrada (case insensitive)');
    }
    
  } catch (error) {
    console.error('❌ Erro geral:', error);
  }
}

debugClass();
