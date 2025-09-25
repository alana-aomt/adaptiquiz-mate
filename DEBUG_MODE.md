# 🐛 Sistema de Debug Mode

## Como funciona

O sistema de debug controla a exibição de logs de desenvolvimento. Por padrão:
- **Desenvolvimento (`npm run dev`)**: Logs habilitados ✅
- **Produção (`npm run build`)**: Logs desabilitados ❌

## Como ativar/desativar

### Opção 1: Variável de Ambiente
Adicione no seu arquivo `.env`:
```bash
# Para habilitar logs em produção
VITE_DEBUG_MODE=true

# Para desabilitar logs (padrão em produção)
VITE_DEBUG_MODE=false
```

### Opção 2: Automático
- `npm run dev` → Debug automático (logs aparecem)
- `npm run build` → Produção (logs ocultos)

## Tipos de logs

### Logs de Debug (controlados pelo DEBUG_MODE)
```javascript
debugLog.log('🔍 Informação de debug');
debugLog.warn('⚠️ Aviso de desenvolvimento');
debugLog.info('ℹ️ Informação geral');
```

### Logs Críticos (sempre aparecem)
```javascript
debugLog.error('❌ Erro crítico'); // Sempre visível
console.error('❌ Erro direto');   // Sempre visível
```

## Exemplo de uso

```typescript
import { debugLog, isDebugMode } from '@/utils/debug';

// Log que só aparece em desenvolvimento
debugLog.log('🔍 Carregando dados...');

// Verificar se está em modo debug
if (isDebugMode()) {
  // Código que só executa em debug
}

// Erro crítico (sempre aparece)
debugLog.error('❌ Falha crítica!');
```

## Vantagens

✅ **Console limpo em produção**
✅ **Debug fácil em desenvolvimento**  
✅ **Controle granular via ambiente**
✅ **Performance melhorada (menos logs)**
✅ **Logs críticos sempre preservados**

## Status atual

- ✅ Quiz.tsx
- ✅ QuizPage.tsx
- ✅ Sessoes.tsx
- ✅ supabase.ts
- ✅ aiService.ts
- ✅ openai.ts
- ✅ groq.ts
