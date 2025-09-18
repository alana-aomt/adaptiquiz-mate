# Componentes Descontinuados

Esta pasta contém componentes que foram removidos das rotas principais da aplicação.

## Componentes Movidos:

### TeacherDashboard.tsx
- **Razão**: Substituído por `TeacherDashboardNew.tsx`
- **Rota anterior**: `/dashboard`
- **Status**: Pode ser removido permanentemente

### EnhancedTeacherDashboard.tsx
- **Razão**: Substituído por `TeacherDashboardNew.tsx` na rota principal
- **Rota anterior**: `/teacher-enhanced`
- **Status**: Pode ser removido permanentemente

### ComponentShowcase.tsx
- **Razão**: Componente de demonstração não necessário em produção
- **Rota anterior**: `/showcase`
- **Status**: Pode ser removido permanentemente

## Ação Recomendada:
Após confirmar que tudo funciona corretamente com `TeacherDashboardNew.tsx`, estes arquivos podem ser excluídos permanentemente.

## Componente Ativo:
- **TeacherDashboardNew.tsx** - Componente principal usado na rota `/` após login como professor