# Feature Flags - Guia Completo

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Instalação](#instalação)
3. [Configuração](#configuração)
4. [Uso em Procedures](#uso-em-procedures)
5. [Uso no Frontend](#uso-no-frontend)
6. [Casos de Uso](#casos-de-uso)
7. [Best Practices](#best-practices)

---

## 🎯 Visão Geral

**Feature Flags** (ou Feature Toggles) permitem:

✅ **Controlar features sem redeploy**
- Ativar/desativar em tempo real
- Rollout gradual
- A/B testing
- Rollback instantâneo

✅ **Reduzir risco em produção**
- Testar com % de usuários
- Monitorar impacto
- Reverter se necessário

✅ **Melhorar experiência de desenvolvimento**
- Desenvolver sem afetar usuários
- Testar em produção com segurança
- Feedback rápido

---

## 📦 Instalação

### 1. Instalar Unleash

```bash
pnpm add unleash-client
```

### 2. Configurar Variáveis de Ambiente

```bash
# .env.local
UNLEASH_URL=https://unleash.seu-dominio.com/api
UNLEASH_API_TOKEN=seu-token-aqui
```

### 3. Inicializar no Servidor

```typescript
// server/_core/index.ts
import { initializeFeatureFlags } from './featureFlags';

// Inicializar ANTES de criar routers
initializeFeatureFlags();

// ... resto do código
```

---

## ⚙️ Configuração

### Features Disponíveis

| Feature | Descrição | Padrão |
|---------|-----------|--------|
| `copilot_chat` | Chat com IA | Ativado |
| `diagnostics_advanced` | Diagnósticos avançados | Ativado |
| `approvals_workflow` | Fluxo de aprovações | Ativado |
| `sentry_monitoring` | Monitoramento com Sentry | Prod only |
| `new_ui_design` | Novo design de UI | Desativado |
| `beta_features` | Recursos beta | Desativado |

### Adicionar Nova Feature

```typescript
// server/_core/featureFlags.ts
export type FeatureName = 
  | 'copilot_chat'
  | 'diagnostics_advanced'
  | 'approvals_workflow'
  | 'sentry_monitoring'
  | 'new_ui_design'
  | 'beta_features'
  | 'sua_nova_feature'; // ← Adicionar aqui

export const DEFAULT_FEATURES: Record<FeatureName, boolean> = {
  // ... features existentes
  sua_nova_feature: false, // ← Padrão
};
```

---

## 🔧 Uso em Procedures

### Verificar Feature Simples

```typescript
// server/routers.ts
import { isFeatureEnabled } from './_core/featureFlags';

export const copilot = {
  chat: protectedProcedure
    .input(z.object({ message: z.string() }))
    .mutation(async ({ input, ctx }) => {
      // Verificar se feature está ativada
      if (!isFeatureEnabled('copilot_chat', {
        userId: ctx.user.id,
        email: ctx.user.email,
        role: ctx.user.role,
        environment: process.env.NODE_ENV as any,
      })) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Feature não disponível',
        });
      }

      // Sua lógica aqui
      return result;
    }),
};
```

### Usar Middleware

```typescript
// server/_core/middleware.ts
import { featureFlagMiddleware } from './featureFlags';

export const withFeatureFlags = (ctx: any) => {
  return featureFlagMiddleware({
    userId: ctx.user.id,
    email: ctx.user.email,
    role: ctx.user.role,
    environment: process.env.NODE_ENV as any,
  });
};
```

```typescript
// server/routers.ts
export const copilot = {
  chat: protectedProcedure
    .use(async ({ ctx, next }) => {
      const flags = withFeatureFlags(ctx);
      return next({ ctx: { ...ctx, flags } });
    })
    .mutation(async ({ input, ctx }) => {
      if (!ctx.flags.isFeatureEnabled('copilot_chat')) {
        throw new TRPCError({ code: 'FORBIDDEN' });
      }
      // ...
    }),
};
```

### Variantes para A/B Testing

```typescript
// server/routers.ts
export const ui = {
  getDesign: protectedProcedure
    .query(async ({ ctx }) => {
      const variant = getFeatureVariant('new_ui_design', {
        userId: ctx.user.id,
        email: ctx.user.email,
        role: ctx.user.role,
        environment: process.env.NODE_ENV as any,
      });

      return {
        design: variant === 'new' ? 'new_design' : 'old_design',
      };
    }),
};
```

---

## 🎨 Uso no Frontend

### Criar Hook

```typescript
// client/src/hooks/useFeatureFlag.ts
import { useAuth } from './useAuth';

export function useFeatureFlag(featureName: string) {
  const { user } = useAuth();
  
  // Chamar procedure no backend
  const { data: flags } = trpc.system.getFeatureFlags.useQuery({
    featureName,
  });

  return flags?.[featureName] ?? false;
}
```

### Usar em Componentes

```typescript
// client/src/pages/Copilot.tsx
import { useFeatureFlag } from '@/hooks/useFeatureFlag';

export function Copilot() {
  const isCopilotEnabled = useFeatureFlag('copilot_chat');

  if (!isCopilotEnabled) {
    return <div>Feature não disponível</div>;
  }

  return <AIChatBox />;
}
```

### Renderização Condicional

```typescript
// client/src/components/FeatureGate.tsx
interface FeatureGateProps {
  feature: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function FeatureGate({ feature, fallback, children }: FeatureGateProps) {
  const isEnabled = useFeatureFlag(feature);

  if (!isEnabled) {
    return fallback ?? null;
  }

  return <>{children}</>;
}
```

```typescript
// Uso
<FeatureGate feature="new_ui_design" fallback={<OldUI />}>
  <NewUI />
</FeatureGate>
```

---

## 💡 Casos de Uso

### 1. Rollout Gradual

```
Dia 1: 10% dos usuários
Dia 2: 25% dos usuários
Dia 3: 50% dos usuários
Dia 4: 100% dos usuários
```

**Benefício:** Detectar problemas cedo com impacto limitado

### 2. A/B Testing

```
Grupo A: 50% - Nova interface
Grupo B: 50% - Interface antiga

Métrica: Conversão, Tempo de uso, Satisfação
```

**Benefício:** Dados para decisões de design

### 3. Beta Features

```
Usuários admin: Acesso a beta
Usuários comuns: Sem acesso
```

**Benefício:** Testar com power users antes de lançar

### 4. Rollback Instantâneo

```
Feature com problema em produção
→ Desativar em 30 segundos
→ Sem redeploy necessário
```

**Benefício:** Minimizar impacto de bugs

### 5. Testes de Performance

```
Feature nova com impacto desconhecido
→ Ativar para 5% dos usuários
→ Monitorar CPU, memória, latência
→ Se OK, aumentar %
```

**Benefício:** Validar performance antes de rollout total

---

## 🎯 Best Practices

### ✅ Faça

- Use nomes descritivos para features
- Sempre tenha fallback seguro
- Monitore impacto de features
- Documente por que feature existe
- Remova features antigas após rollout
- Use contexto do usuário (role, ID)
- Teste feature gates localmente

### ❌ Não faça

- Deixe features ativas indefinidamente
- Dependa de feature flag para segurança
- Use para esconder código ruim
- Ative para 100% sem testar
- Esqueça de remover código antigo
- Ignore erros de feature flags

---

## 📊 Monitoramento

### Verificar Ativação

```bash
# Ir para Unleash Dashboard
# https://seu-unleash-url

# Verificar:
# - Quantos usuários têm acesso
# - Taxa de erro
# - Performance
```

### Alertas

```typescript
// Sentry - Alerta se feature flag falhar
Sentry.captureException(error, {
  tags: {
    featureFlag: 'copilot_chat',
    action: 'check',
  },
});
```

---

## 🚀 Exemplo Completo

### Backend

```typescript
// server/routers.ts
export const diagnostics = {
  create: protectedProcedure
    .input(diagnosticInput)
    .mutation(async ({ input, ctx }) => {
      // Verificar feature
      if (!isFeatureEnabled('diagnostics_advanced', {
        userId: ctx.user.id,
        email: ctx.user.email,
        role: ctx.user.role,
        environment: process.env.NODE_ENV as any,
      })) {
        // Usar versão básica
        return createBasicDiagnostic(input);
      }

      // Usar versão avançada
      return createAdvancedDiagnostic(input);
    }),
};
```

### Frontend

```typescript
// client/src/pages/Diagnostics.tsx
export function Diagnostics() {
  const isAdvancedEnabled = useFeatureFlag('diagnostics_advanced');

  return (
    <div>
      <h1>Diagnóstico</h1>
      
      {isAdvancedEnabled && (
        <AdvancedOptions />
      )}
      
      <DiagnosticForm />
    </div>
  );
}
```

---

## 📞 Recursos

- [Unleash Docs](https://docs.getunleash.io/)
- [Feature Flags Best Practices](https://martinfowler.com/articles/feature-toggles.html)
- [Sentry + Feature Flags](https://docs.sentry.io/)

---

**Última atualização:** 2026-06-01  
**Versão:** 3.0.0
