# Evolumix 360 - Documentação de API

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Autenticação](#autenticação)
3. [Routers tRPC](#routers-trpc)
4. [Exemplos de Uso](#exemplos-de-uso)
5. [Tratamento de Erros](#tratamento-de-erros)
6. [Rate Limiting](#rate-limiting)

---

## 🎯 Visão Geral

Evolumix 360 usa **tRPC** para comunicação entre frontend e backend. Todas as APIs são **type-safe** e **end-to-end**.

### Características
- ✅ Type-safety completo (TypeScript)
- ✅ Sem schema duplication
- ✅ Validação automática
- ✅ Autenticação integrada
- ✅ Error handling estruturado

### Base URL
```
http://localhost:3000/api/trpc  (desenvolvimento)
https://seu-dominio.com/api/trpc (produção)
```

---

## 🔐 Autenticação

### OAuth 2.0 Flow
```
1. Usuário clica em "Entrar"
2. Redireciona para OAuth provider
3. Usuário faz login
4. Callback para /api/oauth/callback
5. Cookie de sessão é criado
6. Usuário é redirecionado para dashboard
```

### Verificar Autenticação
```typescript
// Frontend
const { data: user } = trpc.auth.me.useQuery();

if (!user) {
  // Não autenticado
  window.location.href = getLoginUrl();
}
```

### Logout
```typescript
// Frontend
const logoutMutation = trpc.auth.logout.useMutation();

const handleLogout = async () => {
  await logoutMutation.mutateAsync();
  window.location.href = '/';
};
```

---

## 🔌 Routers tRPC

### 1. Auth Router

#### `auth.me` (Query)
Retorna usuário autenticado

**Resposta:**
```typescript
{
  id: string;
  openId: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: Date;
  lastSignedIn: Date;
}
```

**Uso:**
```typescript
const { data: user } = trpc.auth.me.useQuery();
```

---

#### `auth.logout` (Mutation)
Faz logout do usuário

**Resposta:**
```typescript
{ success: boolean }
```

**Uso:**
```typescript
const logout = trpc.auth.logout.useMutation();
await logout.mutateAsync();
```

---

### 2. Copilot Router

#### `copilot.chat` (Mutation)
Envia pergunta e recebe resposta com RAG

**Input:**
```typescript
{
  message: string;        // Pergunta do usuário
  conversationId?: string; // ID da conversa (opcional)
}
```

**Resposta:**
```typescript
{
  id: string;
  conversationId: string;
  userMessage: string;
  aiResponse: string;
  citations: Array<{
    documentId: string;
    documentTitle: string;
    excerpt: string;
    page?: number;
  }>;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  requiresApproval: boolean;
  createdAt: Date;
}
```

**Uso:**
```typescript
const chat = trpc.copilot.chat.useMutation();

const response = await chat.mutateAsync({
  message: "Qual é a melhor solução para limpeza de pisos?",
  conversationId: "conv_123"
});
```

---

#### `copilot.getConversation` (Query)
Retorna histórico de conversa

**Input:**
```typescript
{ conversationId: string }
```

**Resposta:**
```typescript
{
  id: string;
  userId: string;
  title: string;
  messages: Array<{
    id: string;
    role: 'user' | 'assistant';
    content: string;
    citations?: Array<...>;
    createdAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}
```

**Uso:**
```typescript
const { data: conversation } = trpc.copilot.getConversation.useQuery({
  conversationId: "conv_123"
});
```

---

#### `copilot.listConversations` (Query)
Lista todas as conversas do usuário

**Input:**
```typescript
{ limit?: number; offset?: number }
```

**Resposta:**
```typescript
{
  conversations: Array<{
    id: string;
    title: string;
    lastMessage: string;
    updatedAt: Date;
  }>;
  total: number;
}
```

**Uso:**
```typescript
const { data } = trpc.copilot.listConversations.useQuery({
  limit: 10,
  offset: 0
});
```

---

### 3. Diagnostics Router

#### `diagnostics.create` (Mutation)
Cria novo diagnóstico 360°

**Input:**
```typescript
{
  clientName: string;
  area: number;              // m²
  footTraffic: number;       // pessoas/dia
  currentProducts: string[]; // produtos atuais
  currentConsumption: number; // litros/mês
  currentCost: number;       // R$/mês
}
```

**Resposta:**
```typescript
{
  id: string;
  userId: string;
  clientName: string;
  analysisChemical: string;
  analysisHygiene: string;
  analysisROI: string;
  recommendations: string[];
  closingScript: string;
  roi: {
    beforeCost: number;
    afterCost: number;
    monthlySavings: number;
    paybackMonths: number;
    savingsPercentage: number;
  };
  status: 'draft' | 'completed' | 'approved';
  createdAt: Date;
}
```

**Uso:**
```typescript
const createDiagnostic = trpc.diagnostics.create.useMutation();

const diagnostic = await createDiagnostic.mutateAsync({
  clientName: "Empresa XYZ",
  area: 500,
  footTraffic: 100,
  currentProducts: ["Produto A", "Produto B"],
  currentConsumption: 50,
  currentCost: 2000
});
```

---

#### `diagnostics.get` (Query)
Retorna diagnóstico específico

**Input:**
```typescript
{ diagnosticId: string }
```

**Resposta:**
```typescript
{ /* mesmo formato de create */ }
```

**Uso:**
```typescript
const { data: diagnostic } = trpc.diagnostics.get.useQuery({
  diagnosticId: "diag_123"
});
```

---

#### `diagnostics.list` (Query)
Lista diagnósticos do usuário

**Input:**
```typescript
{ limit?: number; offset?: number; status?: string }
```

**Resposta:**
```typescript
{
  diagnostics: Array<{
    id: string;
    clientName: string;
    status: string;
    createdAt: Date;
  }>;
  total: number;
}
```

**Uso:**
```typescript
const { data } = trpc.diagnostics.list.useQuery({
  limit: 10,
  status: 'approved'
});
```

---

### 4. Documents Router

#### `documents.upload` (Mutation)
Faz upload de documento PDF

**Input:**
```typescript
{
  file: File;           // Arquivo PDF
  title: string;        // Título do documento
  description: string;  // Descrição
  documentType: 'FISPQ' | 'technical_sheet' | 'catalog' | 'other';
  supplierId?: string;  // ID do fornecedor (opcional)
}
```

**Resposta:**
```typescript
{
  id: string;
  title: string;
  documentType: string;
  status: 'pending' | 'approved' | 'archived';
  currentVersionId: string;
  createdAt: Date;
}
```

**Uso:**
```typescript
const upload = trpc.documents.upload.useMutation();

const formData = new FormData();
formData.append('file', file);
formData.append('title', 'FISPQ - Produto XYZ');
formData.append('documentType', 'FISPQ');

const result = await upload.mutateAsync(formData);
```

---

#### `documents.list` (Query)
Lista documentos

**Input:**
```typescript
{ limit?: number; offset?: number; status?: string }
```

**Resposta:**
```typescript
{
  documents: Array<{
    id: string;
    title: string;
    documentType: string;
    status: string;
    createdAt: Date;
  }>;
  total: number;
}
```

**Uso:**
```typescript
const { data } = trpc.documents.list.useQuery({
  limit: 20,
  status: 'approved'
});
```

---

#### `documents.search` (Query)
Busca semântica em documentos

**Input:**
```typescript
{ query: string; limit?: number }
```

**Resposta:**
```typescript
{
  results: Array<{
    documentId: string;
    documentTitle: string;
    excerpt: string;
    relevanceScore: number;
    page?: number;
  }>;
}
```

**Uso:**
```typescript
const { data } = trpc.documents.search.useQuery({
  query: "limpeza de pisos",
  limit: 5
});
```

---

### 5. Approvals Router

#### `approvals.list` (Query)
Lista aprovações pendentes

**Input:**
```typescript
{ limit?: number; offset?: number; status?: string }
```

**Resposta:**
```typescript
{
  approvals: Array<{
    id: string;
    queryId: string;
    submittedBy: string;
    riskLevel: string;
    status: 'pending' | 'approved' | 'rejected';
    submittedAt: Date;
  }>;
  total: number;
}
```

**Uso:**
```typescript
const { data } = trpc.approvals.list.useQuery({
  status: 'pending'
});
```

---

#### `approvals.approve` (Mutation)
Aprova uma minuta

**Input:**
```typescript
{
  approvalId: string;
  notes?: string;
}
```

**Resposta:**
```typescript
{
  id: string;
  status: 'approved';
  approvedAt: Date;
}
```

**Uso:**
```typescript
const approve = trpc.approvals.approve.useMutation();

await approve.mutateAsync({
  approvalId: "appr_123",
  notes: "Aprovado após revisão"
});
```

---

#### `approvals.reject` (Mutation)
Rejeita uma minuta

**Input:**
```typescript
{
  approvalId: string;
  reason: string;
}
```

**Resposta:**
```typescript
{
  id: string;
  status: 'rejected';
  rejectionReason: string;
  rejectedAt: Date;
}
```

**Uso:**
```typescript
const reject = trpc.approvals.reject.useMutation();

await reject.mutateAsync({
  approvalId: "appr_123",
  reason: "Informação incompleta"
});
```

---

### 6. Audit Router

#### `audit.list` (Query)
Lista logs de auditoria

**Input:**
```typescript
{
  limit?: number;
  offset?: number;
  action?: string;
  entityType?: string;
  startDate?: Date;
  endDate?: Date;
}
```

**Resposta:**
```typescript
{
  logs: Array<{
    id: string;
    userId: string;
    action: string;
    entityType: string;
    entityId: string;
    details: Record<string, any>;
    ipAddress: string;
    createdAt: Date;
  }>;
  total: number;
}
```

**Uso:**
```typescript
const { data } = trpc.audit.list.useQuery({
  action: 'chat',
  limit: 50
});
```

---

#### `audit.export` (Query)
Exporta logs em CSV

**Input:**
```typescript
{
  startDate: Date;
  endDate: Date;
  format: 'csv' | 'json';
}
```

**Resposta:**
```typescript
{
  downloadUrl: string;
  fileName: string;
}
```

**Uso:**
```typescript
const { data } = trpc.audit.export.useQuery({
  startDate: new Date('2026-01-01'),
  endDate: new Date('2026-06-01'),
  format: 'csv'
});

// Fazer download
window.location.href = data.downloadUrl;
```

---

### 7. Admin Router

#### `admin.listUsers` (Query)
Lista usuários (admin only)

**Input:**
```typescript
{ limit?: number; offset?: number; role?: string }
```

**Resposta:**
```typescript
{
  users: Array<{
    id: string;
    name: string;
    email: string;
    role: 'user' | 'admin';
    createdAt: Date;
    lastSignedIn: Date;
  }>;
  total: number;
}
```

**Uso:**
```typescript
const { data } = trpc.admin.listUsers.useQuery({
  limit: 20
});
```

---

#### `admin.updateUserRole` (Mutation)
Atualiza role de usuário (admin only)

**Input:**
```typescript
{
  userId: string;
  role: 'user' | 'admin';
}
```

**Resposta:**
```typescript
{
  id: string;
  role: string;
  updatedAt: Date;
}
```

**Uso:**
```typescript
const updateRole = trpc.admin.updateUserRole.useMutation();

await updateRole.mutateAsync({
  userId: "user_123",
  role: "admin"
});
```

---

## 💡 Exemplos de Uso

### Exemplo 1: Chat Técnico Completo

```typescript
// Frontend Component
import { trpc } from '@/lib/trpc';
import { useState } from 'react';

export function ChatComponent() {
  const [message, setMessage] = useState('');
  const [conversationId, setConversationId] = useState<string | undefined>();
  
  const chat = trpc.copilot.chat.useMutation();
  const { data: conversation } = trpc.copilot.getConversation.useQuery(
    { conversationId: conversationId! },
    { enabled: !!conversationId }
  );

  const handleSendMessage = async () => {
    try {
      const response = await chat.mutateAsync({
        message,
        conversationId
      });
      
      setConversationId(response.conversationId);
      setMessage('');
      
      // Mostrar resposta
      console.log('Resposta:', response.aiResponse);
      console.log('Citações:', response.citations);
      
    } catch (error) {
      console.error('Erro:', error);
    }
  };

  return (
    <div>
      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Faça uma pergunta técnica..."
      />
      <button onClick={handleSendMessage} disabled={chat.isPending}>
        Enviar
      </button>
      
      {conversation?.messages.map((msg) => (
        <div key={msg.id}>
          <p>{msg.content}</p>
          {msg.citations && (
            <div>
              <h4>Fontes:</h4>
              {msg.citations.map((citation) => (
                <p key={citation.documentId}>
                  {citation.documentTitle} - p.{citation.page}
                </p>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
```

---

### Exemplo 2: Criar Diagnóstico

```typescript
// Frontend Component
import { trpc } from '@/lib/trpc';
import { useForm } from 'react-hook-form';

export function DiagnosticForm() {
  const { register, handleSubmit } = useForm();
  const createDiagnostic = trpc.diagnostics.create.useMutation();

  const onSubmit = async (data: any) => {
    try {
      const result = await createDiagnostic.mutateAsync({
        clientName: data.clientName,
        area: parseFloat(data.area),
        footTraffic: parseInt(data.footTraffic),
        currentProducts: data.products.split(','),
        currentConsumption: parseFloat(data.consumption),
        currentCost: parseFloat(data.cost)
      });

      console.log('Diagnóstico criado:', result);
      console.log('ROI:', result.roi);
      console.log('Script:', result.closingScript);
      
    } catch (error) {
      console.error('Erro:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('clientName')} placeholder="Nome do cliente" />
      <input {...register('area')} placeholder="Área (m²)" type="number" />
      <input {...register('footTraffic')} placeholder="Fluxo de pessoas" type="number" />
      <input {...register('products')} placeholder="Produtos (separados por vírgula)" />
      <input {...register('consumption')} placeholder="Consumo (litros/mês)" type="number" />
      <input {...register('cost')} placeholder="Custo (R$/mês)" type="number" />
      <button type="submit" disabled={createDiagnostic.isPending}>
        Criar Diagnóstico
      </button>
    </form>
  );
}
```

---

## ⚠️ Tratamento de Erros

### Tipos de Erro

```typescript
// UNAUTHORIZED - Não autenticado
{
  code: 'UNAUTHORIZED',
  message: 'Você precisa estar autenticado'
}

// FORBIDDEN - Sem permissão
{
  code: 'FORBIDDEN',
  message: 'Você não tem permissão para acessar este recurso'
}

// NOT_FOUND - Recurso não encontrado
{
  code: 'NOT_FOUND',
  message: 'Recurso não encontrado'
}

// BAD_REQUEST - Dados inválidos
{
  code: 'BAD_REQUEST',
  message: 'Dados inválidos: campo obrigatório faltando'
}

// INTERNAL_SERVER_ERROR - Erro do servidor
{
  code: 'INTERNAL_SERVER_ERROR',
  message: 'Erro interno do servidor'
}
```

### Tratamento no Frontend

```typescript
const mutation = trpc.diagnostics.create.useMutation({
  onError: (error) => {
    if (error.code === 'UNAUTHORIZED') {
      // Redirecionar para login
      window.location.href = getLoginUrl();
    } else if (error.code === 'BAD_REQUEST') {
      // Mostrar erro de validação
      toast.error(error.message);
    } else {
      // Erro genérico
      toast.error('Erro ao criar diagnóstico');
    }
  }
});
```

---

## 🚦 Rate Limiting

### Limites Globais
- **1000 requisições por segundo** por servidor
- **100 requisições por minuto** por usuário
- **10 requisições por segundo** para LLM

### Headers de Rate Limit
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1623456789
```

### Tratamento de Rate Limit

```typescript
const mutation = trpc.copilot.chat.useMutation({
  onError: (error) => {
    if (error.code === 'TOO_MANY_REQUESTS') {
      // Aguardar e tentar novamente
      setTimeout(() => {
        mutation.mutate(data);
      }, 5000);
    }
  }
});
```

---

**Última atualização:** 2026-06-01  
**Versão:** 3a694293
