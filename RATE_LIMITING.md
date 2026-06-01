# Rate Limiting - Proteção contra Abuso

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Instalação](#instalação)
3. [Configuração](#configuração)
4. [Uso em Procedures](#uso-em-procedures)
5. [Monitoramento](#monitoramento)

---

## 🎯 Visão Geral

**Rate Limiting** protege sua aplicação contra:

✅ **Abuso de API**
- Limite requisições por IP/usuário
- Proteger endpoints caros (LLM, busca)

✅ **Ataques DDoS**
- Limite global por IP
- Detectar padrões anormais

✅ **Proteção de Custos**
- GROQ: Limite 10 requisições/min por usuário
- Pinecone: Limite 30 buscas/min por usuário

---

## 📦 Instalação

```bash
pnpm add express-rate-limit rate-limit-redis redis
```

---

## ⚙️ Configuração

### Tipos de Rate Limiters

| Limiter | Limite | Uso |
|---------|--------|-----|
| **Global** | 1000/15min | Todas as requisições |
| **Auth** | 5/15min | Login/OAuth |
| **LLM** | 10/min | Chat com IA |
| **Search** | 30/min | Buscas Pinecone |
| **API** | 100/min | API geral |

### Configurar em .env.local

```bash
# Opcional: Redis para rate limiting distribuído
REDIS_URL=redis://localhost:6379
```

---

## 🔧 Uso em Procedures

### Aplicar Rate Limiter a Procedure

```typescript
// server/routers.ts
import { llmLimiter } from './_core/rateLimiter';

export const copilot = {
  chat: protectedProcedure
    .input(z.object({ message: z.string() }))
    .mutation(async ({ input, ctx }) => {
      // Rate limiter é aplicado automaticamente
      // Se limite atingido, retorna erro 429
      
      return result;
    }),
};
```

### Aplicar Globalmente

```typescript
// server/_core/index.ts
import { globalLimiter, authLimiter } from './rateLimiter';

app.use(globalLimiter); // Aplicar a todas as requisições
app.post('/api/oauth/callback', authLimiter, (req, res) => {
  // ...
});
```

---

## 📊 Monitoramento

### Ver Limites em Resposta

```bash
curl -i http://localhost:3000/api/trpc/copilot.chat

# Headers de resposta:
# RateLimit-Limit: 10
# RateLimit-Remaining: 9
# RateLimit-Reset: 1234567890
```

### Alertas

```typescript
// Sentry - Alerta se muitas requisições atingem limite
Sentry.captureMessage('Rate limit atingido', 'warning', {
  tags: {
    endpoint: 'copilot.chat',
    userId: ctx.user.id,
  },
});
```

---

## 🔐 Boas Práticas

✅ **Faça:**
- Use rate limiting em endpoints caros
- Monitore padrões de abuso
- Ajuste limites baseado em uso real
- Notifique usuários quando atingem limite

❌ **Não faça:**
- Limite muito rigoroso (frustra usuários)
- Limite muito permissivo (sem proteção)
- Esqueça de limpar cache de Redis

---

## 🆘 Troubleshooting

### Problema: "429 Too Many Requests"

**Solução:**
- Aguardar tempo de reset
- Verificar se limite está correto
- Aumentar limite se necessário

### Problema: Rate limiting não funciona

**Solução:**
```bash
# Verificar se Redis está rodando
redis-cli ping
# Deve retornar: PONG

# Se não tiver Redis, usar memória (padrão)
# Não funciona em múltiplas instâncias
```

---

**Última atualização:** 2026-06-01  
**Versão:** 3.0.0
