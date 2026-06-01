# Monitoring & Alertas - Sentry Setup

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Instalação](#instalação)
3. [Configuração](#configuração)
4. [Integração](#integração)
5. [Alertas](#alertas)
6. [Troubleshooting](#troubleshooting)

---

## 🎯 Visão Geral

**Sentry** é uma plataforma de error tracking que monitora:
- ✅ Erros em produção
- ✅ Performance issues
- ✅ Crashes
- ✅ Alertas em tempo real

### Benefícios
- Detecção automática de bugs
- Stack traces completos
- Contexto do usuário
- Histórico de erros
- Alertas por email/Slack

---

## 📦 Instalação

### 1. Criar Conta Sentry

1. Ir para https://sentry.io
2. Criar conta (gratuito para começar)
3. Criar novo projeto
4. Selecionar **Node.js** como plataforma
5. Copiar **DSN** (Data Source Name)

### 2. Instalar Dependências

```bash
pnpm add @sentry/node @sentry/tracing
```

### 3. Adicionar ao GitHub Secrets

```bash
# Adicionar em GitHub Settings → Secrets
SENTRY_DSN=https://seu-dsn@sentry.io/seu-projeto-id
SENTRY_AUTH_TOKEN=seu-auth-token
```

---

## ⚙️ Configuração

### Passo 1: Criar Arquivo de Configuração

```typescript
// server/_core/sentry.ts
import * as Sentry from "@sentry/node";
import { nodeProfilingIntegration } from "@sentry/profiling-node";

export function initSentry() {
  Sentry.init({
    // DSN do seu projeto Sentry
    dsn: process.env.SENTRY_DSN,
    
    // Ambiente
    environment: process.env.NODE_ENV || "development",
    
    // Taxa de amostragem (0.0 - 1.0)
    // 1.0 = 100% dos eventos
    tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
    
    // Profiling
    profilesSampleRate: 0.1,
    integrations: [
      nodeProfilingIntegration(),
      new Sentry.Integrations.Http({ tracing: true }),
      new Sentry.Integrations.OnUncaughtException(),
      new Sentry.Integrations.OnUnhandledRejection(),
    ],
    
    // Release (versão do seu app)
    release: process.env.npm_package_version,
    
    // Ignorar erros específicos
    ignoreErrors: [
      // Browser extensions
      "top.GLOBALS",
      // Random plugins/extensions
      "chrome-extension://",
      "moz-extension://",
      // See http://blog.errorception.com/2012/03/tale-of-unfindable-js-error.html
      "Can't find variable: ZiteReader",
      "jigsaw is not defined",
      "ComboSearch is not defined",
    ],
  });
}

export { Sentry };
```

### Passo 2: Inicializar no Servidor

```typescript
// server/_core/index.ts
import { initSentry, Sentry } from "./sentry";

// Inicializar Sentry PRIMEIRO
initSentry();

// ... resto do código
```

### Passo 3: Capturar Erros em Procedures

```typescript
// server/routers.ts
import { Sentry } from "./_core/sentry";

export const appRouter = router({
  copilot: {
    chat: protectedProcedure
      .input(z.object({ message: z.string() }))
      .mutation(async ({ input, ctx }) => {
        try {
          // Seu código aqui
          return result;
        } catch (error) {
          // Capturar erro no Sentry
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
  },
});
```

---

## 🔗 Integração

### Integração com GitHub

1. Ir para **Integrations** no Sentry
2. Procurar por **GitHub**
3. Conectar seu repositório
4. Sentry criará automaticamente issues no GitHub

### Integração com Slack

1. Ir para **Integrations** no Sentry
2. Procurar por **Slack**
3. Conectar seu workspace
4. Configurar alertas para Slack

### Integração com Email

1. Ir para **Alerts** no Sentry
2. Criar novo **Alert Rule**
3. Configurar notificações por email

---

## 🚨 Alertas

### Criar Alert Rule

1. Ir para **Alerts** → **Create Alert Rule**
2. Configurar:
   - **When**: Condição (ex: "An event is seen")
   - **If**: Filtro (ex: "level is error")
   - **Then**: Ação (ex: "Send email to admin@example.com")

### Exemplo: Alerta para Erros Críticos

```
When: An event is seen
If: level is error AND error.type is "TRPCError"
Then: Send email to admin@example.com AND Send to Slack #alerts
```

### Exemplo: Alerta para Performance

```
When: Transactions are slower than threshold
If: duration > 5000ms
Then: Send email to admin@example.com
```

---

## 📊 Dashboard

### Métricas Importantes

| Métrica | O que significa | Ação |
|---------|-----------------|------|
| **Error Rate** | % de requisições com erro | Investigar se > 5% |
| **Crash Rate** | % de sessões com crash | Investigar se > 1% |
| **P95 Latency** | 95º percentil de latência | Otimizar se > 2s |
| **Apdex Score** | Satisfação do usuário | Manter > 0.95 |

### Visualizar Dashboard

1. Ir para **Dashboard** no Sentry
2. Ver gráficos em tempo real
3. Clicar em eventos para detalhes

---

## 🔍 Troubleshooting

### Problema: Eventos não aparecem no Sentry

**Solução:**
1. Verificar se `SENTRY_DSN` está correto
2. Verificar se `initSentry()` é chamado antes de outros imports
3. Verificar se há erros sendo lançados
4. Verificar logs do servidor

### Problema: Muitos eventos spam

**Solução:**
1. Aumentar `tracesSampleRate` (ex: 0.01 = 1%)
2. Adicionar filtros em `ignoreErrors`
3. Usar `beforeSend` para filtrar eventos

```typescript
beforeSend(event, hint) {
  // Ignorar erros de rede
  if (event.exception) {
    const error = hint.originalException;
    if (error?.message?.includes("Network")) {
      return null;
    }
  }
  return event;
}
```

### Problema: Performance impactada

**Solução:**
1. Reduzir `tracesSampleRate`
2. Usar `profilesSampleRate` menor
3. Usar integração seletiva

---

## 📈 Monitoramento de Performance

### Rastrear Transações Customizadas

```typescript
import { Sentry } from "./_core/sentry";

export const diagnostics = {
  create: protectedProcedure
    .input(diagnosticInput)
    .mutation(async ({ input, ctx }) => {
      const transaction = Sentry.startTransaction({
        name: "diagnostics.create",
        op: "http.server",
      });

      try {
        // Seu código aqui
        return result;
      } finally {
        transaction.finish();
      }
    }),
};
```

### Spans para Operações Específicas

```typescript
const span = transaction.startChild({
  op: "db.query",
  description: "Fetch user diagnostics",
});

try {
  const diagnostics = await db.diagnostics.findMany({
    where: { userId: ctx.user.id },
  });
} finally {
  span.finish();
}
```

---

## 🔐 Boas Práticas

✅ **Faça:**
- Capturar contexto do usuário
- Usar tags para filtrar
- Monitorar performance
- Revisar alertas regularmente
- Rotacionar tokens Sentry

❌ **Não faça:**
- Capturar dados sensíveis (senhas, tokens)
- Ignorar todos os erros
- Deixar `tracesSampleRate` em 1.0 em produção
- Usar DSN em código (usar env vars)

---

## 📞 Recursos

- [Documentação Sentry](https://docs.sentry.io/)
- [Node.js Integration](https://docs.sentry.io/platforms/node/)
- [Performance Monitoring](https://docs.sentry.io/platforms/node/performance/)
- [Pricing](https://sentry.io/pricing/)

---

**Última atualização:** 2026-06-01  
**Versão:** 3.0.0
