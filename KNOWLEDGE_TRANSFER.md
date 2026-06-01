# Evolumix 360 - Guia de Transferência de Conhecimento

## 📚 Índice
1. [Visão Geral do Sistema](#visão-geral-do-sistema)
2. [Arquitetura de Decisões](#arquitetura-de-decisões)
3. [Lógica de Negócio](#lógica-de-negócio)
4. [Guia de Manutenção](#guia-de-manutenção)
5. [Escalabilidade e Performance](#escalabilidade-e-performance)
6. [Roadmap Futuro](#roadmap-futuro)

---

## 🎯 Visão Geral do Sistema

### Propósito
Evolumix 360 é um **copiloto técnico inteligente** para consultores de higiene profissional. Ele:

1. **Fornece respostas técnicas** baseadas em 185+ documentos (FISPQs, fichas técnicas)
2. **Realiza diagnósticos estruturados** em 3 pilares: Químico, Higiene, ROI
3. **Calcula economia** com precisão matemática
4. **Gera scripts comerciais** automaticamente
5. **Gerencia aprovações** com detecção de risco
6. **Mantém auditoria completa** para conformidade

### Usuários
- **Consultores** - Usam o sistema para diagnósticos e chat técnico
- **Administradores** - Gerenciam documentos, aprovações e usuários
- **Proprietário** - Monitora performance e ROI

### Fluxo Principal
```
Consultor acessa → Faz login → Escolhe funcionalidade
  ├─ Chat Técnico: Faz pergunta → Busca RAG → LLM responde → Cita fontes
  ├─ Diagnóstico: Preenche dados → IA analisa → Calcula ROI → Gera script
  ├─ Documentos: Faz upload → Indexa → Disponibiliza para RAG
  └─ Aprovações: Revisa minutas críticas → Aprova/Rejeita → Auditoria
```

---

## 🏗️ Arquitetura de Decisões

### 1. Por que tRPC?
**Decisão:** Usar tRPC em vez de REST/GraphQL

**Razões:**
- Type-safety end-to-end (TypeScript no frontend e backend)
- Sem schema duplication (um único arquivo de tipos)
- Melhor DX (developer experience)
- Menor bundle size que GraphQL
- Integração perfeita com React

**Impacto:**
- Qualquer mudança no backend é imediatamente refletida no frontend
- Erros de tipo são capturados em tempo de compilação
- Menos bugs em produção

### 2. Por que Drizzle ORM?
**Decisão:** Usar Drizzle em vez de Sequelize/TypeORM

**Razões:**
- Type-safe queries (sem strings SQL)
- Migrations automáticas
- Suporta MySQL, PostgreSQL, SQLite
- Melhor performance que ORMs tradicionais
- Comunidade crescente

**Impacto:**
- Queries são validadas em tempo de compilação
- Fácil migrar para outro banco se necessário
- Menos overhead de runtime

### 3. Por que Pinecone para RAG?
**Decisão:** Usar Pinecone em vez de Elasticsearch/Weaviate

**Razões:**
- Managed vector database (sem DevOps)
- Busca semântica de alta qualidade
- Escalável automaticamente
- Integração simples com LLMs
- Custo previsível

**Impacto:**
- Respostas mais relevantes (busca por significado, não keywords)
- Sem necessidade de gerenciar infraestrutura
- Fácil adicionar novos documentos

### 4. Por que GROQ para LLM?
**Decisão:** Usar GROQ em vez de OpenAI/Claude

**Razões:**
- Velocidade 10x mais rápida que OpenAI
- Custo 50% menor
- Modelos open-source (Mixtral, Llama)
- Ideal para aplicações de produção
- Latência baixa (< 100ms)

**Impacto:**
- Respostas instantâneas (melhor UX)
- Custo operacional reduzido
- Possibilidade de usar modelos especializados

### 5. Por que Manus OAuth?
**Decisão:** Usar Manus OAuth em vez de Auth0/Firebase

**Razões:**
- Integração nativa com plataforma Manus
- Sem custo adicional
- Gerenciamento de usuários simplificado
- Sessões seguras com JWT

**Impacto:**
- Autenticação pronta para usar
- Sem dependência de serviço externo
- Fácil migrar para outro provider se necessário

---

## 💼 Lógica de Negócio

### 1. Sistema de Diagnóstico 360°

#### Entrada
```typescript
{
  clientName: string;
  area: number;              // em m²
  footTraffic: number;       // pessoas/dia
  currentProducts: string[]; // produtos atuais
  currentConsumption: number; // litros/mês
  currentCost: number;       // R$/mês
}
```

#### Processamento
1. **Validação** - Verifica se dados estão completos
2. **Análise Química** - LLM analisa produtos vs. alternativas
3. **Análise Higiene** - LLM avalia conformidade e riscos
4. **Análise ROI** - Calcula economia com fórmulas matemáticas
5. **Recomendações** - Gera lista de ações prioritárias
6. **Script Comercial** - Cria pitch de fechamento

#### Saída
```typescript
{
  id: string;
  analysisChemical: string;  // Análise estruturada
  analysisHygiene: string;   // Análise estruturada
  analysisROI: string;       // Análise estruturada
  recommendations: string[]; // Lista de ações
  closingScript: string;     // Script de venda
  roi: {
    beforeCost: number;      // Custo antes (R$/mês)
    afterCost: number;       // Custo depois (R$/mês)
    monthlySavings: number;  // Economia mensal
    paybackMonths: number;   // Payback em meses
    savingsPercentage: number; // % de economia
  };
}
```

#### Fórmulas Matemáticas
```
Consumo Diário = Consumo Mensal / 30

Custo Diário Atual = Custo Mensal / 30

Custo por m² = Custo Diário / Área

Rendimento = Área / Consumo Diário (m²/litro)

Custo Novo = (Área / Rendimento Novo) * Preço Novo

Economia Mensal = Custo Atual - Custo Novo

Payback = Investimento / Economia Mensal

ROI % = (Economia Anual / Investimento) * 100
```

### 2. Sistema de Aprovações com Detecção de Risco

#### Classificação de Risco
```typescript
enum RiskLevel {
  LOW = "low",           // Resposta segura, sem crítica
  MEDIUM = "medium",     // Resposta com cuidados
  HIGH = "high",         // Resposta crítica, requer revisão
  CRITICAL = "critical"  // Resposta muito crítica, bloqueia
}
```

#### Critérios de Risco
- **LOW**: Perguntas genéricas, informações públicas
- **MEDIUM**: Recomendações de produtos, cálculos
- **HIGH**: Diagnósticos com impacto comercial
- **CRITICAL**: Recomendações de segurança, conformidade legal

#### Fluxo de Aprovação
```
Consultor submete resposta
    ↓
Sistema classifica risco
    ↓
Se risco >= HIGH:
    ├─ Entra em fila de aprovação
    ├─ Admin é notificado
    ├─ Admin revisa e aprova/rejeita
    └─ Resultado é registrado em auditoria
Senão:
    └─ Resposta é liberada imediatamente
```

### 3. Pipeline RAG (Retrieval-Augmented Generation)

#### Fase 1: Indexação
```
PDF é carregado
    ↓
Texto é extraído (OCR se necessário)
    ↓
Texto é dividido em chunks (500 tokens cada)
    ↓
Cada chunk é convertido em embedding (GROQ)
    ↓
Embeddings são armazenados no Pinecone
    ↓
Metadados são salvos no banco (documento, versão, página)
```

#### Fase 2: Busca
```
Pergunta do usuário
    ↓
Pergunta é convertida em embedding (GROQ)
    ↓
Pinecone busca chunks similares (cosine similarity > 0.7)
    ↓
Top 5 chunks mais relevantes são retornados
    ↓
Chunks são ordenados por relevância
    ↓
Contexto é enviado para LLM
```

#### Fase 3: Geração
```
LLM recebe:
  - Pergunta do usuário
  - Contexto dos documentos (chunks)
  - Instruções de sistema (cite sempre as fontes)
    ↓
LLM gera resposta
    ↓
Sistema extrai citações automaticamente
    ↓
Sistema valida se resposta está baseada no contexto
    ↓
Resposta é retornada com citações
```

### 4. Validação de Qualidade

#### Faithfulness Score
```
Mede se a resposta é fiel ao contexto fornecido

Score = (Sentenças citadas / Sentenças totais) * 100

Interpretação:
- > 90%: Excelente (resposta bem fundamentada)
- 70-90%: Bom (resposta aceitável)
- 50-70%: Aceitável (revisar)
- < 50%: Ruim (possível alucinação)
```

#### Citation Coverage
```
Mede percentual de resposta que é citado

Coverage = (Palavras citadas / Palavras totais) * 100

Interpretação:
- > 80%: Resposta bem documentada
- 50-80%: Resposta parcialmente documentada
- < 50%: Resposta com pouca documentação
```

---

## 🔧 Guia de Manutenção

### Tarefas Diárias
- [ ] Verificar logs de erro
- [ ] Monitorar performance do LLM
- [ ] Verificar fila de aprovações
- [ ] Responder a dúvidas de usuários

### Tarefas Semanais
- [ ] Revisar auditoria de operações
- [ ] Verificar espaço em disco
- [ ] Fazer backup do banco de dados
- [ ] Revisar métricas de uso

### Tarefas Mensais
- [ ] Análise de ROI do sistema
- [ ] Revisão de documentos indexados
- [ ] Otimização de queries lentas
- [ ] Planejamento de melhorias

### Tarefas Trimestrais
- [ ] Atualização de dependências
- [ ] Revisão de segurança
- [ ] Planejamento de features
- [ ] Treinamento de novos admins

### Troubleshooting Comum

#### Problema: Chat não retorna respostas
**Diagnóstico:**
```bash
# Verificar status do GROQ
curl -H "Authorization: Bearer $GROQ_API_KEY" https://api.groq.com/openai/v1/models

# Verificar logs
tail -f /var/log/evolumix/error.log
```

**Solução:**
- Verificar API key do GROQ
- Verificar quota de requisições
- Reiniciar servidor

#### Problema: Documentos não aparecem em buscas
**Diagnóstico:**
```bash
# Verificar índices no Pinecone
curl -H "Api-Key: $PINECONE_API_KEY" https://api.pinecone.io/indexes
```

**Solução:**
- Re-indexar documentos
- Verificar dimensionalidade dos embeddings
- Verificar conexão com Pinecone

#### Problema: Banco de dados lento
**Diagnóstico:**
```sql
-- Verificar queries lentas
SHOW PROCESSLIST;

-- Verificar índices
SHOW INDEX FROM conversations;
```

**Solução:**
- Adicionar índices em colunas frequentes
- Otimizar queries
- Aumentar recursos do servidor

---

## 📈 Escalabilidade e Performance

### Métricas Importantes
```
Latência P95 < 500ms
Disponibilidade > 99.9%
Taxa de erro < 0.1%
Throughput > 1000 req/s
```

### Gargalos Conhecidos
1. **LLM Latency** - GROQ pode levar até 2s em picos
2. **Pinecone Search** - Busca semântica pode levar 500ms
3. **Database Queries** - Queries complexas podem ser lentas
4. **File Upload** - Upload de PDFs grandes pode levar minutos

### Estratégias de Otimização

#### 1. Caching
```typescript
// Cachear respostas frequentes
const cache = new Map<string, CachedResponse>();

// TTL de 1 hora
const TTL = 60 * 60 * 1000;
```

#### 2. Async Processing
```typescript
// Processar documentos em background
queue.add({
  type: 'index_document',
  documentId: doc.id,
  priority: 'high'
});
```

#### 3. Database Indexing
```sql
-- Índices essenciais
CREATE INDEX idx_user_openid ON users(openId);
CREATE INDEX idx_conversation_userid ON conversations(userId);
CREATE INDEX idx_document_status ON documents(status);
CREATE INDEX idx_approval_status ON approvals(status);
```

#### 4. Query Optimization
```typescript
// Usar select específico
const user = await db.select({
  id: users.id,
  name: users.name,
  email: users.email
}).from(users).where(eq(users.id, userId));
```

### Roadmap de Escalabilidade

**Curto Prazo (1-3 meses)**
- [ ] Implementar caching de respostas
- [ ] Otimizar queries do banco
- [ ] Adicionar índices faltantes

**Médio Prazo (3-6 meses)**
- [ ] Implementar message queue (Bull/RabbitMQ)
- [ ] Adicionar CDN para assets
- [ ] Implementar real-time com WebSockets

**Longo Prazo (6-12 meses)**
- [ ] Migrar para microserviços
- [ ] Implementar GraphQL
- [ ] Adicionar machine learning para recomendações

---

## 🚀 Roadmap Futuro

### Features Planejadas

#### V4 (Próxima)
- [ ] Integração com CRM (Salesforce, Pipedrive)
- [ ] Relatórios exportáveis (PDF, Excel)
- [ ] Integração com WhatsApp para notificações
- [ ] Dashboard de analytics em tempo real

#### V5 (Futuro)
- [ ] Machine learning para previsão de ROI
- [ ] Integração com e-commerce para pedidos
- [ ] Mobile app (React Native)
- [ ] Suporte a múltiplos idiomas

#### V6 (Longo Prazo)
- [ ] Marketplace de consultores
- [ ] Integração com IoT para monitoramento
- [ ] IA generativa para criação de conteúdo
- [ ] Blockchain para auditoria imutável

---

## 📞 Contato e Suporte

**Proprietário:** Caio de Alencar  
**Email:** caiodealencar.contato@gmail.com  
**Admin:** evolumixrca12@gmail.com  

**Documentação:**
- ARCHITECTURE.md - Arquitetura técnica
- DEPLOYMENT_GUIDE.md - Guia de deployment
- API.md - Documentação de APIs
- DATABASE.md - Documentação do banco

---

**Última atualização:** 2026-06-01  
**Versão:** 3a694293  
**Status:** Pronto para produção
