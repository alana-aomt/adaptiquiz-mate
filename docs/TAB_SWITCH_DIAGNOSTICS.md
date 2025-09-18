# Sistema de Diagnóstico de Troca de Abas

## 🎯 Objetivo

Este sistema foi criado para investigar e diagnosticar o problema relatado onde a aplicação React parece recarregar completamente toda vez que você troca de aba no Chrome e volta.

## 🔧 O que foi implementado

### 1. Hook de Diagnóstico (`useTabSwitchDiagnostics`)
- **Localização**: `src/hooks/useTabSwitchDiagnostics.ts`
- **Funcionalidade**: Monitora eventos da aplicação e coleta dados em tempo real

### 2. Componente de Visualização (`TabSwitchDiagnostics`)
- **Localização**: `src/components/TabSwitchDiagnostics.tsx`
- **Funcionalidade**: Painel flutuante no canto inferior direito que exibe os dados

### 3. Página de Instruções (`DiagnosticsInstructions`)
- **Localização**: `src/components/DiagnosticsInstructions.tsx`
- **URL**: `http://localhost:8081/diagnostics`
- **Funcionalidade**: Explica como usar o sistema e interpretar os resultados

## 📊 Dados Coletados

### Eventos Monitorados:
1. **Page Reload** - Detecta se a página está recarregando completamente
2. **Visibility Change** - Monitora quando a aba fica oculta/visível
3. **Component State** - Verifica se componentes React continuam ativos
4. **Network Requests** - Intercepta requisições HTTP/fetch

### Métricas Exibidas:
- **Número de reloads** da página
- **Tempo total** que a aba ficou oculta
- **Estado dos componentes** principais (React, Router, etc.)
- **Log de eventos** em tempo real
- **Contagem de requisições** de rede

## 🧪 Como Testar

### Passo 1: Acessar a aplicação
```bash
npm run dev
# Acessar: http://localhost:8081/
```

### Passo 2: Observar o painel de diagnóstico
- Painel aparece no **canto inferior direito**
- Mostra status em tempo real

### Passo 3: Simular o problema
1. Deixe a aplicação aberta na aba
2. Abra outras abas
3. Navegue por alguns minutos
4. Volte para a aba da aplicação
5. Observe os dados no painel

### Passo 4: Interpretar os resultados

#### ✅ Comportamento Normal:
- **Reloads**: 1-2 (apenas reload inicial)
- **Componentes**: Todos com ✓ (check verde)
- **Rede**: Poucas requisições ao voltar
- **Visibilidade**: Eventos normais de hidden/visible

#### ⚠️ Problema Detectado:
- **Reloads**: 3+ (muitos reloads = problema!)
- **Componentes**: Com ⚠️ (componentes inativos)
- **Rede**: Muitas requisições = app recarregou
- **Tempo oculta**: Muito tempo = Chrome descarregou a aba

## 🔍 Diagnóstico e Soluções

### Cenário 1: Muitos Page Reloads
**Problema**: Código React com useEffect infinito ou re-renderizações
**Solução**: Revisar useEffect, dependências e state management

### Cenário 2: Componentes Ficam Inativos
**Problema**: Chrome está descarregando a aba por falta de memória
**Solução**: Implementar persistência de estado (localStorage, sessionStorage)

### Cenário 3: Muitas Requisições de Rede
**Problema**: App está reinicializando completamente
**Solução**: Cache de dados, React Query com persistência

### Cenário 4: Tudo Normal
**Problema**: Pode ser percepção ou cache local
**Solução**: Otimizações de performance ou ajustes no cache

## 📁 Arquivos Criados/Modificados

### Novos Arquivos:
- `src/hooks/useTabSwitchDiagnostics.ts`
- `src/components/TabSwitchDiagnostics.tsx`
- `src/components/DiagnosticsInstructions.tsx`
- `TAB_SWITCH_DIAGNOSTICS.md` (este arquivo)

### Arquivos Modificados:
- `src/App.tsx` - Integrou o sistema de diagnóstico
- `src/components/AppWithAuth.tsx` - Adicionou data-attributes para tracking

## 🎮 URLs de Teste

- **Aplicação principal**: `http://localhost:8081/`
- **Instruções detalhadas**: `http://localhost:8081/diagnostics`
- **Dashboard legado**: `http://localhost:8081/legacy`

## 🔧 Funcionalidades Avançadas

### Persistência de Dados
- Os dados são salvos no localStorage
- Continuam disponíveis após reloads
- Auto-limpeza após 5 minutos

### Interceptação de Rede
- Monitora tanto `fetch()` quanto `XMLHttpRequest`
- Registra URL e método de cada requisição
- Detecta se há "rajadas" de requisições ao voltar para a aba

### Monitoramento de Componentes
- Verifica se QueryClient está ativo
- Confirma se React Router está funcionando
- Valida se AppWithAuth continua renderizado
- Verifica se o root do React está poblado

## 📊 Próximos Passos

Após coletar os dados, você pode:

1. **Analisar os padrões** nos eventos registrados
2. **Identificar a causa raiz** baseado nas métricas
3. **Implementar a solução apropriada** conforme o diagnóstico
4. **Verificar se o problema foi resolvido** usando o mesmo sistema

---

**Status**: ✅ Sistema implementado e funcional
**Testado**: ✅ Compilação e execução ok
**Próximo**: 🔬 Coleta de dados e análise