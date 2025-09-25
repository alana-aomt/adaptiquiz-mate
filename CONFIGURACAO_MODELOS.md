# Configuração de Modelos de IA

## OpenAI - Modelos "Mini" Recomendados

Para usar modelos mais econômicos da OpenAI, configure as seguintes variáveis no seu arquivo `.env`:

### 1. Chave de API
```bash
VITE_OPENAI_API_KEY=sk-proj-sua_chave_aqui
```

### 2. Modelo (opcional)
```bash
# Modelos recomendados por custo/performance:
VITE_OPENAI_MODEL=gpt-4o-mini        # Mais barato e rápido (recomendado)
VITE_OPENAI_MODEL=gpt-3.5-turbo      # Padrão - econômico
VITE_OPENAI_MODEL=gpt-4o             # Mais caro - melhor qualidade
VITE_OPENAI_MODEL=gpt-4-turbo        # Equilíbrio custo/qualidade
```

## Como Obter a Chave OpenAI

1. **Acesse**: https://platform.openai.com/api-keys
2. **Faça login** na sua conta OpenAI
3. **Clique em "Create new secret key"**
4. **Copie a chave** (começa com `sk-proj-` ou `sk-`)
5. **Cole no arquivo `.env`**:
   ```bash
   VITE_OPENAI_API_KEY=sk-proj-sua_chave_aqui
   ```

## Modelos "Mini" Disponíveis

### GPT-4o-mini (Recomendado)
- **Custo**: Muito baixo
- **Velocidade**: Muito rápida
- **Qualidade**: Boa para geração de questões
- **Ideal para**: Uso em produção

### GPT-3.5-turbo (Padrão)
- **Custo**: Baixo
- **Velocidade**: Rápida
- **Qualidade**: Adequada
- **Ideal para**: Desenvolvimento e testes

## Configuração Completa do .env

```bash
# OpenAI
VITE_OPENAI_API_KEY=sk-proj-sua_chave_aqui
VITE_OPENAI_MODEL=gpt-4o-mini

# GROQ (opcional - alternativa gratuita)
VITE_GROQ_API_KEY=sua_chave_groq_aqui
VITE_MODEL=llama-3.1-8b-instant

# Supabase
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_supabase
```

## Verificação

Após configurar, acesse a aplicação e:
1. **Abra o console** (F12)
2. **Vá para edição de quiz**
3. **Verifique os logs** que mostram os modelos detectados
4. **Confirme** que ambos os provedores aparecem no seletor
