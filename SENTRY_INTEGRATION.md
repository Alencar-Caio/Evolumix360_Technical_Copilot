# Sentry Integration - Setup Completo

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Setup Sentry](#setup-sentry)
3. [Integração com Aplicação](#integração-com-aplicação)
4. [Dashboard de Métricas](#dashboard-de-métricas)
5. [Alertas](#alertas)
6. [Troubleshooting](#troubleshooting)

---

## 🎯 Visão Geral

**Sentry** monitora:
- ✅ Erros em produção
- ✅ Performance issues
- ✅ Crashes
- ✅ Alertas em tempo real

### Benefícios

| Benefício | Descrição |
|-----------|-----------|
| **Detecção Automática** | Erros capturados automaticamente |
| **Stack Traces** | Informações completas de erro |
| **Contexto** | Dados do usuário, browser, etc |
| **Alertas** | Notificações por email/Slack |
| **Histórico** | Rastreamento de tendências |

---

## 🔧 Setup Sentry

### Passo 1: Criar Conta

1. Ir para https://sentry.io
2. Clique em **Sign Up**
3. Preencha:
   - Email
   - Senha
   - Nome da organização
4. Confirme email

### Passo 2: Criar Projeto

1. Clique em **Create Project**
2. Selecione:
   - **Platform**: Node.js
   - **Alert frequency**: Default
3. Clique em **Create Project**

### Passo 3: Copiar DSN

1. Você verá instruções de setup
2. Copie o **DSN** (algo como: `https://key@sentry.io/project-id`)
3. Salve em local seguro

### Passo 4: Configurar Variáveis de Ambiente

```bash
# .env.local
SENTRY_DSN=https://seu-key@sentry.io/seu-project-id
SENTRY_AUTH_TOKEN=seu-auth-token
```

### Passo 5: Gerar Auth Token (Opcional)

1. Vá para **Settings** → **Auth Tokens**
2. Clique em **Create New Token**
3. Marque:
   - `project:read`
   - `project:write`
   - `org:read`
4. Copie o token

---

## 🔗 Integração com Aplicação

### 1. Instalar Dependências

```bash
pnpm add @sentry/node @sentry/tracing
```

### 2. Inicializar Sentry

```typescript
// server/_core/sentry.ts
import * as Sentry from "@sentry/node";
import { nodeProfilingIntegration } from "@sentry/profiling-node";

export function initSentry() {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || "development",
    tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
    profilesSampleRate: 0.1,
    integrations: [
      nodeProfilingIntegration(),
      new Sentry.Integrations.Http({ tracing: true }),
      new Sentry.Integrations.OnUncaughtException(),
      new Sentry.Integrations.OnUnhandledRejection(),
    ],
    release: process.env.npm_package_version,
  });
}
```

### 3. Inicializar no Servidor

```typescript
// server/_core/index.ts
import { initSentry } from "./sentry";

// PRIMEIRA COISA
initSentry();

// ... resto do código
```

### 4. Capturar Erros em Procedures

```typescript
// server/routers.ts
import { Sentry } from "./_core/sentry";

export const copilot = {
  chat: protectedProcedure
    .input(z.object({ message: z.string() }))
    .mutation(async ({ input, ctx }) => {
      try {
        // Seu código aqui
        return result;
      } catch (error) {
        // Capturar no Sentry
        Sentry.captureException(error, {
          contexts: {
            user: {
              id: ctx.user.id,
              email: ctx.user.email,
            },
          },
          tags: {
            procedure: "copilot.chat",
            userId: ctx.user.id,
          },
        });
        throw error;
      }
    }),
};
```

---

## 📊 Dashboard de Métricas

### Acessar Dashboard

1. Ir para http://localhost:3000/admin/metrics
2. Ver em tempo real:
   - Taxa de erro
   - Latência P95
   - Throughput
   - Usuários ativos

### Componentes

| Componente | Descrição |
|-----------|-----------|
| **KPIs** | Métricas principais (erro, latência, etc) |
| **Alertas** | Problemas detectados |
| **Gráficos** | Visualização de tendências |
| **Sentry Link** | Link para dashboard Sentry |

### Usar Dashboard

```typescript
// client/src/pages/AdminMetrics.tsx
// Já implementado com:
// - Gráficos de erro, latência, throughput
// - KPIs em cards
// - Alertas automáticos
// - Integração com Sentry
```

---

## 🚨 Configurar Alertas

### Via Dashboard Sentry

1. Vá para **Alerts** → **Create Alert Rule**
2. Configure:
   - **When**: An event is seen
   - **If**: level is error
   - **Then**: Send email to seu-email@example.com

### Alertas Recomendados

```
1. Error rate > 5%
   → Email + Slack

2. Crash rate > 1%
   → Email + PagerDuty

3. P95 latency > 2s
   → Email

4. New issue detected
   → Email + Slack
```

### Integração com Slack

1. Vá para **Integrations** → **Slack**
2. Clique em **Add to Slack**
3. Autorize Sentry
4. Selecione canal
5. Clique em **Authorize**

---

## 📈 Monitoramento de Performance

### Rastrear Transações

```typescript
// Automático para HTTP requests
// Sentry já rastreia automaticamente

// Custom transaction
const transaction = Sentry.startTransaction({
  name: "diagnostics.create",
  op: "http.server",
});

try {
  // Seu código
} finally {
  transaction.finish();
}
```

### Spans para Operações

```typescript
const span = transaction.startChild({
  op: "db.query",
  description: "Fetch user diagnostics",
});

try {
  const data = await db.diagnostics.findMany();
} finally {
  span.finish();
}
```

---

## 🔍 Analisar Erros

### No Dashboard Sentry

1. Vá para **Issues**
2. Clique em um erro
3. Ver:
   - Stack trace completo
   - Contexto do usuário
   - Breadcrumbs (eventos anteriores)
   - Histórico

### Resolver Issue

1. Clique em **Resolve**
2. Escolha:
   - **Resolve**: Marcar como resolvido
   - **Ignore**: Ignorar futuras ocorrências
   - **Assign**: Atribuir a alguém

---

## 🔐 Segurança

### Proteger DSN

```bash
# ❌ Não faça
const dsn = "https://key@sentry.io/project-id"; // No código!

# ✅ Faça
const dsn = process.env.SENTRY_DSN; // Em variável de ambiente
```

### Filtrar Dados Sensíveis

```typescript
beforeSend(event, hint) {
  // Remover dados sensíveis
  if (event.request?.cookies) {
    delete event.request.cookies;
  }
  return event;
}
```

---

## 📊 Pricing

| Plano | Eventos/mês | Preço |
|-------|------------|-------|
| **Free** | 5.000 | Grátis |
| **Team** | 50.000 | $29/mês |
| **Business** | 500.000+ | Custom |

---

## 🆘 Troubleshooting

### Problema: Eventos não aparecem

**Solução:**
```bash
# 1. Verificar DSN
echo $SENTRY_DSN

# 2. Verificar se Sentry foi inicializado
# Procurar em logs: "[Sentry] Initialized"

# 3. Testar manualmente
import { Sentry } from "./sentry";
Sentry.captureMessage("Test", "info");

# 4. Reiniciar servidor
pnpm dev
```

### Problema: Muitos eventos spam

**Solução:**
```typescript
// Reduzir sample rate
tracesSampleRate: 0.01, // 1% em produção

// Filtrar eventos
beforeSend(event) {
  if (event.exception?.values?.[0]?.type === "NetworkError") {
    return null; // Ignorar
  }
  return event;
}
```

### Problema: Performance impactada

**Solução:**
```typescript
// Reduzir profiling
profilesSampleRate: 0.01,

// Desabilitar integração HTTP se não precisar
integrations: (integrations) => {
  return integrations.filter(
    (i) => i.name !== 'Http'
  );
}
```

---

## 📞 Recursos

- [Sentry Docs](https://docs.sentry.io/)
- [Node.js Integration](https://docs.sentry.io/platforms/node/)
- [Performance Monitoring](https://docs.sentry.io/platforms/node/performance/)
- [Pricing](https://sentry.io/pricing/)

---

**Última atualização:** 2026-06-01  
**Versão:** 3.0.0
