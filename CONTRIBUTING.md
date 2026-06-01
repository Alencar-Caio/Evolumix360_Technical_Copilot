# Evolumix 360 - Guia de Contribuição

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Antes de Começar](#antes-de-começar)
3. [Workflow de Desenvolvimento](#workflow-de-desenvolvimento)
4. [Padrões de Código](#padrões-de-código)
5. [Commits e PRs](#commits-e-prs)
6. [Testing](#testing)
7. [Documentação](#documentação)

---

## 🎯 Visão Geral

Este é um projeto **proprietário** de Caio de Alencar. Contribuições externas não são aceitas.

**Este guia é para:**
- Desenvolvedores internos
- Equipe de manutenção
- Consultores técnicos autorizados

---

## 🔒 Antes de Começar

### Acesso
- [ ] Você tem acesso ao repositório privado?
- [ ] Você tem credenciais de desenvolvimento?
- [ ] Você assinou o NDA (se aplicável)?

### Ambiente
- [ ] Node.js 22.13.0+ instalado
- [ ] pnpm 10.4.1+ instalado
- [ ] MySQL/TiDB configurado
- [ ] Variáveis de ambiente configuradas

---

## 🔄 Workflow de Desenvolvimento

### 1. Setup Inicial

```bash
# Clonar repositório
git clone https://github.com/seu-usuario/evolumix-360.git
cd evolumix-360

# Instalar dependências
pnpm install

# Configurar variáveis de ambiente
cp .env.example .env.local
# Editar .env.local com valores reais

# Setup do banco de dados
pnpm drizzle-kit generate
pnpm drizzle-kit migrate

# Iniciar servidor
pnpm run dev
```

### 2. Criar Feature Branch

```bash
# Atualizar main
git checkout main
git pull origin main

# Criar branch para feature
git checkout -b feature/descricao-da-feature

# Exemplo:
git checkout -b feature/add-email-notifications
```

### 3. Desenvolvimento

```bash
# Fazer mudanças no código
# Testar localmente
pnpm run dev

# Rodar testes
pnpm test

# Verificar tipos
pnpm type-check

# Lint
pnpm lint
```

### 4. Commit

```bash
# Adicionar mudanças
git add .

# Commit com mensagem descritiva
git commit -m "feat: adicionar notificações por email"

# Push para branch
git push origin feature/add-email-notifications
```

### 5. Pull Request

- [ ] Criar PR no GitHub
- [ ] Descrever mudanças claramente
- [ ] Referenciar issues relacionadas
- [ ] Aguardar review
- [ ] Fazer ajustes se solicitado
- [ ] Merge após aprovação

---

## 📝 Padrões de Código

### TypeScript
- ✅ Use tipos explícitos
- ✅ Evite `any`
- ✅ Use interfaces para objetos
- ✅ Use enums para valores fixos

```typescript
// ✅ Bom
interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

// ❌ Ruim
const user: any = { id: '123', name: 'John' };
```

### React
- ✅ Use functional components
- ✅ Use hooks para estado
- ✅ Memoize callbacks com useCallback
- ✅ Memoize valores com useMemo

```typescript
// ✅ Bom
export function UserCard({ userId }: { userId: string }) {
  const { data: user } = trpc.users.get.useQuery({ userId });
  
  return <div>{user?.name}</div>;
}

// ❌ Ruim
export const UserCard = (props: any) => {
  return <div>{props.user.name}</div>;
};
```

### tRPC
- ✅ Use `publicProcedure` ou `protectedProcedure`
- ✅ Valide inputs com Zod
- ✅ Retorne tipos explícitos
- ✅ Trate erros apropriadamente

```typescript
// ✅ Bom
export const userRouter = router({
  get: protectedProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ input, ctx }) => {
      const user = await db.users.findById(input.userId);
      if (!user) throw new TRPCError({ code: 'NOT_FOUND' });
      return user;
    })
});

// ❌ Ruim
export const userRouter = router({
  get: publicProcedure
    .query(async () => {
      return db.users.findAll();
    })
});
```

### Tailwind CSS
- ✅ Use utility classes
- ✅ Use @apply para componentes reutilizáveis
- ✅ Respeite design tokens
- ✅ Mobile-first approach

```tsx
// ✅ Bom
<div className="flex items-center justify-between p-4 rounded-lg bg-card border border-border">
  <h2 className="text-lg font-semibold text-foreground">Title</h2>
</div>

// ❌ Ruim
<div style={{ display: 'flex', padding: '16px', backgroundColor: '#fff' }}>
  <h2 style={{ fontSize: '18px', fontWeight: 'bold' }}>Title</h2>
</div>
```

---

## 📌 Commits e PRs

### Commit Messages
Usar formato Conventional Commits:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Tipos:**
- `feat` - Nova feature
- `fix` - Bug fix
- `docs` - Documentação
- `style` - Formatação
- `refactor` - Refatoração
- `perf` - Performance
- `test` - Testes
- `chore` - Manutenção

**Exemplos:**
```
feat(copilot): add email notifications for approvals
fix(diagnostics): correct ROI calculation formula
docs(deployment): update Railway deployment guide
refactor(database): optimize user queries with indexes
test(auth): add OAuth flow tests
```

### Pull Request Template

```markdown
## Descrição
Descrever as mudanças e por quê

## Tipo de Mudança
- [ ] Bug fix
- [ ] Nova feature
- [ ] Breaking change
- [ ] Documentação

## Como Testar
Passos para testar as mudanças

## Checklist
- [ ] Código segue padrões do projeto
- [ ] Testes adicionados/atualizados
- [ ] Documentação atualizada
- [ ] Sem erros de lint
- [ ] TypeScript valida
- [ ] Testado localmente

## Screenshots (se aplicável)
Adicionar screenshots de mudanças UI

## Issues Relacionadas
Closes #123
```

---

## 🧪 Testing

### Rodar Testes
```bash
# Todos os testes
pnpm test

# Teste específico
pnpm test -- auth.test.ts

# Com coverage
pnpm test -- --coverage

# Watch mode
pnpm test -- --watch
```

### Escrever Testes
```typescript
// server/auth.test.ts
import { describe, it, expect } from 'vitest';
import { createTRPCMsw } from 'trpc-msw';
import { appRouter } from './routers';

describe('auth', () => {
  it('should return current user', async () => {
    const caller = appRouter.createCaller({
      user: { id: 'user_123', role: 'user' }
    });
    
    const user = await caller.auth.me();
    expect(user.id).toBe('user_123');
  });

  it('should throw on logout', async () => {
    const caller = appRouter.createCaller({
      user: { id: 'user_123', role: 'user' }
    });
    
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});
```

### Coverage Mínimo
- [ ] 80% de cobertura em routers críticos
- [ ] 70% de cobertura em helpers
- [ ] 100% em funções de segurança

---

## 📚 Documentação

### Atualizar Documentação
- [ ] ARCHITECTURE.md - Se mudar arquitetura
- [ ] API.md - Se adicionar/modificar endpoints
- [ ] DATABASE.md - Se mudar schema
- [ ] DEPLOYMENT_GUIDE.md - Se mudar deploy
- [ ] KNOWLEDGE_TRANSFER.md - Se mudar lógica de negócio

### Comentários no Código
```typescript
// ✅ Bom: Explicar POR QUÊ, não O QUÊ
// Usar Pinecone em vez de Elasticsearch porque:
// 1. Managed service (sem DevOps)
// 2. Integração nativa com LLMs
// 3. Custo previsível
const pineconeIndex = await pinecone.Index(indexName);

// ❌ Ruim: Comentário óbvio
// Buscar usuário no banco
const user = await db.users.findById(userId);
```

### JSDoc para Funções Públicas
```typescript
/**
 * Calcula o ROI baseado em dados de diagnóstico
 * 
 * @param diagnostic - Dados do diagnóstico
 * @returns Objeto com cálculos de ROI
 * @throws Error se dados inválidos
 * 
 * @example
 * const roi = calculateROI({
 *   currentCost: 2000,
 *   newCost: 1500
 * });
 */
export function calculateROI(diagnostic: Diagnostic): ROIResult {
  // implementação
}
```

---

## 🚀 Checklist Final

Antes de fazer commit:
- [ ] Código segue padrões do projeto
- [ ] Testes passam (`pnpm test`)
- [ ] Sem erros de lint (`pnpm lint`)
- [ ] TypeScript valida (`pnpm type-check`)
- [ ] Build funciona (`pnpm build`)
- [ ] Documentação atualizada
- [ ] Commits com mensagens descritivas
- [ ] Sem secrets commitados

---

## 📞 Suporte

**Dúvidas?** Entre em contato com:
- Caio de Alencar: caiodealencar.contato@gmail.com
- Admin: evolumixrca12@gmail.com

---

**Última atualização:** 2026-06-01  
**Versão:** 3a694293
