# 🚀 Configuração do Supabase - AdaptiQuiz Mate

## Passo a Passo Completo

### 1. Criar Conta no Supabase

1. Acesse: https://supabase.com
2. Clique em "Start your project"
3. Faça login com GitHub, Google ou email
4. Clique em "New Project"

### 2. Criar Novo Projeto

1. **Nome do Projeto**: `adaptiquiz-mate` (ou qualquer nome)
2. **Database Password**: Crie uma senha forte (salve em local seguro)
3. **Region**: Escolha a mais próxima (ex: South America - São Paulo)
4. Clique em "Create new project"

### 3. Configurar Banco de Dados

1. No painel do Supabase, vá em **SQL Editor**
2. Clique em **New Query**
3. Copie todo o conteúdo do arquivo `supabase-schema.sql`
4. Cole no editor e clique em **Run**

### 4. Obter Chaves de API

1. Vá em **Settings** > **API**
2. Copie os seguintes valores:

```
Project URL: https://xxxxx.supabase.co
anon public key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 5. Configurar Variáveis de Ambiente

1. No seu projeto, edite o arquivo `.env`:

```env
# OpenAI API Key
VITE_OPENAI_API_KEY=sk-proj-sua_chave_openai

# Supabase Configuration
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 6. Testar a Conexão

1. Execute o projeto: `npm run dev`
2. Faça um quiz de teste
3. Verifique no Supabase se os dados foram salvos:
   - Vá em **Table Editor**
   - Verifique as tabelas `quiz_sessions` e `question_bank`

## 📊 Estrutura do Banco de Dados

### Tabela: `quiz_sessions`
Armazena todas as sessões de quiz dos alunos:
- `student_name`: Nome do aluno
- `student_id`: ID único do aluno
- `topic`: Assunto do quiz
- `score`: Pontuação final
- `proficiency_level`: Nível de proficiência
- `questions`: Detalhes de cada questão (JSON)

### Tabela: `question_bank`
Banco de questões reutilizáveis:
- `question`: Texto da questão
- `options`: Array com 4 alternativas
- `correct_answer`: Índice da resposta correta
- `difficulty`: Nível de dificuldade
- `usage_count`: Quantas vezes foi usada
- `success_rate`: Taxa de acertos

## 🔧 Funcionalidades Implementadas

### Para Alunos:
- ✅ Identificação por nome/ID
- ✅ Quiz adaptativo com IA
- ✅ Salvamento automático de resultados
- ✅ Histórico de performance

### Para Professores:
- ✅ Dashboard completo de monitoramento
- ✅ Estatísticas em tempo real
- ✅ Identificação de tópicos difíceis
- ✅ Exportação de dados para CSV
- ✅ Banco de questões reutilizável

## 🚨 Solução de Problemas

### Erro: "Configuração do Supabase não encontrada"
- Verifique se as variáveis estão no arquivo `.env`
- Certifique-se de que começam com `VITE_`
- Reinicie o servidor de desenvolvimento

### Erro: "Failed to fetch"
- Verifique se a URL do Supabase está correta
- Confirme se a chave anon está correta
- Verifique se as tabelas foram criadas

### Dados não aparecem no dashboard
- Verifique se o RLS (Row Level Security) está configurado
- Confirme se as políticas de acesso estão ativas
- Teste fazendo um quiz e verificando se salva

## 📈 Próximos Passos

1. **Configurar autenticação** (opcional)
2. **Adicionar mais relatórios**
3. **Implementar notificações**
4. **Criar sistema de turmas**
5. **Adicionar gamificação**

## 💡 Dicas

- Use o **Table Editor** do Supabase para visualizar dados
- O **SQL Editor** permite consultas customizadas
- O **Dashboard** mostra estatísticas em tempo real
- Exporte dados regularmente para backup

---

🎉 **Pronto!** Seu sistema de monitoramento educacional está funcionando!
