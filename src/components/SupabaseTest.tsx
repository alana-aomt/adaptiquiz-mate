import { useState, useEffect } from 'react';
import { supabase } from '@/services/supabase';

export const SupabaseTest = () => {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const runTests = async () => {
      console.log('🧪 ===================');
      console.log('🧪 INICIANDO TESTES DO SUPABASE');
      console.log('🧪 ===================');

      const results = [];

      // Teste 1: Conectividade básica
      try {
        console.log('🔍 Teste 1: Verificando conectividade básica...');
        const { data, error } = await supabase.from('classes').select('count');
        results.push({
          test: 'Conectividade básica',
          success: !error,
          data: data,
          error: error?.message
        });
        console.log('📊 Resultado teste 1:', { success: !error, data, error });
      } catch (e) {
        results.push({
          test: 'Conectividade básica',
          success: false,
          error: e.message
        });
        console.error('❌ Erro no teste 1:', e);
      }

      // Teste 2: Listar todas as turmas
      try {
        console.log('🔍 Teste 2: Listando todas as turmas...');
        const { data, error } = await supabase.from('classes').select('*');
        results.push({
          test: 'Listar turmas',
          success: !error,
          data: data,
          error: error?.message
        });
        console.log('📊 Resultado teste 2:', { success: !error, count: data?.length, data, error });
      } catch (e) {
        results.push({
          test: 'Listar turmas',
          success: false,
          error: e.message
        });
        console.error('❌ Erro no teste 2:', e);
      }

      // Teste 3: Listar todos os membros
      try {
        console.log('🔍 Teste 3: Listando todos os membros...');
        const { data, error } = await supabase.from('class_members').select('*');
        results.push({
          test: 'Listar membros',
          success: !error,
          data: data,
          error: error?.message
        });
        console.log('📊 Resultado teste 3:', { success: !error, count: data?.length, data, error });
      } catch (e) {
        results.push({
          test: 'Listar membros',
          success: false,
          error: e.message
        });
        console.error('❌ Erro no teste 3:', e);
      }

      // Teste 4: Listar membros de uma turma específica (ID 3)
      try {
        console.log('🔍 Teste 4: Listando membros da turma ID 3...');
        const { data, error } = await supabase
          .from('class_members')
          .select('*')
          .eq('class_id', 3);
        results.push({
          test: 'Membros turma 3',
          success: !error,
          data: data,
          error: error?.message
        });
        console.log('📊 Resultado teste 4:', { success: !error, count: data?.length, data, error });
      } catch (e) {
        results.push({
          test: 'Membros turma 3',
          success: false,
          error: e.message
        });
        console.error('❌ Erro no teste 4:', e);
      }

      // Teste 5: Verificar usuário atual
      try {
        console.log('🔍 Teste 5: Verificando usuário atual...');
        const { data: { user }, error } = await supabase.auth.getUser();
        results.push({
          test: 'Usuário atual',
          success: !error,
          data: { id: user?.id, email: user?.email, role: user?.user_metadata?.role },
          error: error?.message
        });
        console.log('📊 Resultado teste 5:', { success: !error, user: user?.id, error });
      } catch (e) {
        results.push({
          test: 'Usuário atual',
          success: false,
          error: e.message
        });
        console.error('❌ Erro no teste 5:', e);
      }

      console.log('🧪 ===================');
      console.log('🧪 TESTES CONCLUÍDOS');
      console.log('🧪 Resultados:', results);
      console.log('🧪 ===================');

      setTestResults(results);
      setLoading(false);
    };

    runTests();
  }, []);

  if (loading) {
    return (
      <div className="p-6 bg-gray-100 rounded-lg">
        <h3 className="text-lg font-bold mb-4">🧪 Testando Conectividade Supabase</h3>
        <p>Executando testes...</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 rounded-lg">
      <h3 className="text-lg font-bold mb-4">🧪 Resultados dos Testes Supabase</h3>
      <div className="space-y-3">
        {testResults.map((result, index) => (
          <div key={index} className={`p-3 rounded ${result.success ? 'bg-green-100' : 'bg-red-100'}`}>
            <div className="flex items-center gap-2">
              <span>{result.success ? '✅' : '❌'}</span>
              <strong>{result.test}</strong>
            </div>
            {result.data && (
              <div className="mt-2 text-sm">
                <strong>Dados:</strong> {JSON.stringify(result.data, null, 2)}
              </div>
            )}
            {result.error && (
              <div className="mt-2 text-sm text-red-600">
                <strong>Erro:</strong> {result.error}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};