# Troubleshooting Avançado - Monitoring, CI/CD e Produção

## 📋 Índice
1. [Problemas com Sentry](#problemas-com-sentry)
2. [Problemas com GitHub Actions](#problemas-com-github-actions)
3. [Problemas em Produção](#problemas-em-produção)
4. [Debugging Avançado](#debugging-avançado)
5. [Otimização de Performance](#otimização-de-performance)

---

## 🔍 Problemas com Sentry

### Problema: "Eventos não aparecem no Sentry"

**Sintomas:**
- Dashboard Sentry vazio
- Nenhum erro sendo capturado

**Solução:**
```bash
# 1. Verificar se SENTRY_DSN está configurado
grep SENTRY_DSN .env.local

# 2. Verificar se Sentry foi inicializado
# Procurar em server/_core/index.ts:
# import { initSentry } from "./sentry";
# initSentry(); // Deve ser primeira linha

# 3. Testar captura manual
# Adicione em um route:
import { Sentry } from "./sentry";
Sentry.captureMessage("Test message", "info");

# 4. Verificar se DSN é válido
# Formato: https://key@sentry.io/project-id

# 5. Reiniciar servidor
pnpm dev
```

---

### Problema: "Muitos eventos spam no Sentry"

**Sintomas:**
- Quota atingida rapidamente
- Muitos eventos duplicados

**Solução:**
```typescript
// server/_core/sentry.ts
Sentry.init({
  // Reduzir sample rate
  tracesSampleRate: 0.01, // 1% em produção
  
  // Filtrar eventos
  beforeSend(event, hint) {
    // Ignorar erros de rede
    if (event.exception) {
      const error = hint.originalException;
      if (error?.message?.includes("Network")) {
        return null;
      }
    }
    return event;
  },
  
  // Ignorar certos erros
  ignoreErrors: [
    "top.GLOBALS",
    "chrome-extension://",
    "moz-extension://",
  ],
});
```

---

### Problema: "Performance impactada por Sentry"

**Sintomas:**
- Aplicação mais lenta após adicionar Sentry
- Alto uso de CPU

**Solução:**
```typescript
// Reduzir profiling
profilesSampleRate: 0.01, // Apenas 1% das requisições

// Desabilitar integração de HTTP se não precisar
integrations: [
  // Remover se não precisa
  // new Sentry.Integrations.Http({ tracing: true }),
],

// Usar integração seletiva
integrations: (integrations) => {
  return integrations.filter(
    (integration) => integration.name !== 'Http'
  );
},
```

---

## 🔄 Problemas com GitHub Actions

### Problema: "Workflow não roda"

**Sintomas:**
- Nenhuma ação em "Actions"
- Workflow não aparece

**Solução:**
```bash
# 1. Verificar se arquivo YAML está correto
# .github/workflows/test.yml deve existir

# 2. Verificar sintaxe YAML
# Usar: https://www.yamllint.com/

# 3. Verificar se branch é a correta
# Workflow roda apenas em branches especificadas:
# on:
#   push:
#     branches: [main, develop]

# 4. Fazer push para triggerar
git add .github/workflows/test.yml
git commit -m "Add GitHub Actions"
git push origin main
```

---

### Problema: "Testes falhando no CI/CD"

**Sintomas:**
```
Error: Tests failed
```

**Solução:**
```bash
# 1. Rodar testes localmente primeiro
pnpm test

# 2. Se passar localmente mas falhar no CI:
# - Verificar se variáveis de ambiente estão configuradas
# - GitHub → Settings → Secrets

# 3. Verificar logs do workflow
# GitHub → Actions → Clique no workflow → Ver logs

# 4. Adicionar debug
# .github/workflows/test.yml:
- name: Debug
  run: |
    echo "DATABASE_URL: $DATABASE_URL"
    echo "Node version: $(node -v)"
    echo "pnpm version: $(pnpm -v)"
```

---

### Problema: "Secrets não estão sendo usados"

**Sintomas:**
```
Error: DATABASE_URL is not defined
```

**Solução:**
```yaml
# .github/workflows/test.yml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      # Adicionar env com secrets
      - name: Run tests
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
          JWT_SECRET: ${{ secrets.JWT_SECRET }}
        run: pnpm test
```

---

### Problema: "Deploy não está acontecendo"

**Sintomas:**
- Código foi pushed mas não deployou
- Workflow passou mas nada mudou

**Solução:**
```bash
# 1. Verificar se deploy job está configurado
# .github/workflows/deploy.yml deve ter:
# jobs:
#   deploy:
#     needs: [test]
#     if: github.ref == 'refs/heads/main'

# 2. Verificar se secrets estão configurados
# GitHub → Settings → Secrets:
# - RAILWAY_TOKEN (se usando Railway)
# - RENDER_DEPLOY_KEY (se usando Render)

# 3. Verificar logs do deploy
# GitHub → Actions → Deploy → Ver logs

# 4. Testar deploy manualmente
# Railway: railway up
# Render: render-cli deploy
```

---

## 🚀 Problemas em Produção

### Problema: "Aplicação não inicia em produção"

**Sintomas:**
```
Error: Cannot find module 'express'
```

**Solução:**
```bash
# 1. Verificar se dependências foram instaladas
# Logs de deploy devem mostrar: "pnpm install"

# 2. Verificar se build foi bem-sucedido
# Logs devem mostrar: "Build successful"

# 3. Verificar se variáveis de ambiente estão configuradas
# Railway/Render → Variables → Verificar todas

# 4. Verificar se porta está correta
# Não hardcode porta, use: process.env.PORT || 3000

# 5. Ver logs em tempo real
# Railway: railway logs
# Render: render logs
```

---

### Problema: "Banco de dados não conecta em produção"

**Sintomas:**
```
Error: connect ECONNREFUSED
```

**Solução:**
```bash
# 1. Verificar DATABASE_URL
# Railway/Render → Variables → DATABASE_URL

# 2. Testar conexão
# Conectar via MySQL client:
mysql -h host -u user -p database

# 3. Verificar se firewall permite conexão
# Railway/Render → Network → Verificar regras

# 4. Verificar se banco está rodando
# Railway → Database → Status

# 5. Recriar banco se necessário
# Railway → Delete Database → Create New
```

---

### Problema: "Memória cheia / Out of Memory"

**Sintomas:**
```
Error: JavaScript heap out of memory
```

**Solução:**
```bash
# 1. Aumentar memória disponível
# Railway/Render → Plan → Upgrade para mais RAM

# 2. Identificar memory leak
# Usar Sentry → Performance → Memory

# 3. Otimizar código
# - Remover listeners não utilizados
# - Usar streams para arquivos grandes
# - Implementar cache com limite de tamanho

# 4. Monitorar com Sentry
# Sentry → Alerts → Memory usage
```

---

### Problema: "Timeout em requisições"

**Sintomas:**
```
Error: Request timeout after 30000ms
```

**Solução:**
```typescript
// Aumentar timeout
const TIMEOUT = 60000; // 60 segundos

// Implementar retry
async function withRetry(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await Promise.race([
        fn(),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Timeout')), TIMEOUT)
        ),
      ]);
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(r => setTimeout(r, 1000 * Math.pow(2, i)));
    }
  }
}

// Usar em procedures
export const copilot = {
  chat: protectedProcedure
    .input(z.object({ message: z.string() }))
    .mutation(async ({ input }) => {
      return withRetry(() => invokeLLM({ messages: [...] }));
    }),
};
```

---

## 🔧 Debugging Avançado

### Usar Node Inspector

```bash
# 1. Iniciar com debugger
node --inspect server/_core/index.ts

# 2. Abrir Chrome DevTools
# chrome://inspect

# 3. Clique em "inspect" na aplicação

# 4. Debugar:
# - Breakpoints
# - Step through code
# - Watch expressions
```

---

### Profiling com Clinic.js

```bash
# 1. Instalar
npm install -g clinic

# 2. Rodar com profiler
clinic doctor -- node server/_core/index.ts

# 3. Fazer requisições para gerar dados

# 4. Parar (Ctrl + C)

# 5. Analisar relatório
# Abre automaticamente no navegador
```

---

### Heap Snapshots

```bash
# 1. Iniciar com debugger
node --inspect server/_core/index.ts

# 2. Chrome DevTools → Memory

# 3. Tirar snapshot inicial

# 4. Fazer operações que causam memory leak

# 5. Tirar snapshot final

# 6. Comparar snapshots
# Procurar por objetos que cresceram
```

---

## ⚡ Otimização de Performance

### Adicionar Índices no Banco

```typescript
// drizzle/schema.ts
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
}, (table) => ({
  // Adicionar índices
  emailIdx: index('email_idx').on(table.email),
  nameIdx: index('name_idx').on(table.name),
}));
```

---

### Implementar Cache

```typescript
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 600 }); // 10 minutos

export const copilot = {
  chat: protectedProcedure
    .input(z.object({ message: z.string() }))
    .query(async ({ input }) => {
      // Verificar cache
      const cached = cache.get(input.message);
      if (cached) return cached;
      
      // Buscar resultado
      const result = await invokeLLM({ messages: [...] });
      
      // Salvar em cache
      cache.set(input.message, result);
      
      return result;
    }),
};
```

---

### Usar Pagination

```typescript
export const diagnostics = {
  list: protectedProcedure
    .input(z.object({
      limit: z.number().default(10),
      offset: z.number().default(0),
    }))
    .query(async ({ input, ctx }) => {
      const [diagnostics, total] = await Promise.all([
        db.diagnostics
          .findMany({
            where: { userId: ctx.user.id },
            limit: input.limit,
            offset: input.offset,
          }),
        db.diagnostics.count({
          where: { userId: ctx.user.id },
        }),
      ]);
      
      return { diagnostics, total };
    }),
};
```

---

### Usar Lazy Loading

```typescript
// client/src/pages/Diagnostics.tsx
import { Suspense, lazy } from 'react';

const DiagnosticDetail = lazy(() => 
  import('./DiagnosticDetail').then(m => ({ default: m.DiagnosticDetail }))
);

export function Diagnostics() {
  return (
    <Suspense fallback={<Skeleton />}>
      <DiagnosticDetail />
    </Suspense>
  );
}
```

---

## 📊 Monitoramento Contínuo

### Configurar Alertas Sentry

```typescript
// Alerta para erro rate alto
// Sentry → Alerts → Create Alert Rule
// When: Error rate is above 5%
// Then: Send email + Slack

// Alerta para performance
// When: P95 latency > 2s
// Then: Send email

// Alerta para crashes
// When: Crash rate > 1%
// Then: Send email + PagerDuty
```

---

### Monitorar com New Relic (Opcional)

```bash
# 1. Instalar
pnpm add newrelic

# 2. Adicionar em server/_core/index.ts (PRIMEIRA LINHA)
require('newrelic');

# 3. Configurar newrelic.js
# npm newrelic create-config

# 4. Adicionar license key
# NEW_RELIC_LICENSE_KEY=seu-key-aqui
```

---

## 📞 Recursos Avançados

| Ferramenta | Uso | Link |
|-----------|-----|------|
| Sentry | Error tracking | https://sentry.io |
| New Relic | APM | https://newrelic.com |
| Clinic.js | Profiling | https://clinicjs.org |
| Node Inspector | Debugging | https://nodejs.org/en/docs/guides/debugging-getting-started |
| Datadog | Monitoring | https://www.datadoghq.com |

---

**Última atualização:** 2026-06-01  
**Versão:** 3.0.0
