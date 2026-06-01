# Evolumix 360 - Documentação de Database

## 📋 Índice
1. [Schema Overview](#schema-overview)
2. [Tabelas](#tabelas)
3. [Relacionamentos](#relacionamentos)
4. [Queries Úteis](#queries-úteis)
5. [Performance](#performance)
6. [Backup e Recovery](#backup-e-recovery)

---

## 🏗️ Schema Overview

### Visão Geral
```
Evolumix 360 usa MySQL/TiDB com Drizzle ORM

Tabelas principais:
├── users (autenticação)
├── conversations (histórico de chat)
├── documents (gerenciamento de PDFs)
├── diagnostics (diagnósticos 360°)
├── approvals (fluxo de aprovações)
└── audit_logs (auditoria imutável)
```

### Características
- ✅ Type-safe com Drizzle ORM
- ✅ Migrations automáticas
- ✅ Índices otimizados
- ✅ Constraints de integridade
- ✅ Timestamps automáticos

---

## 📊 Tabelas

### 1. `users`
Usuários autenticados do sistema

```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  openId VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  loginMethod VARCHAR(50) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  lastSignedIn TIMESTAMP NULL,
  
  INDEX idx_openId (openId),
  INDEX idx_email (email),
  INDEX idx_role (role)
);
```

**Campos:**
- `id` - UUID único
- `openId` - Identificador Manus OAuth
- `name` - Nome completo
- `email` - Email do usuário
- `loginMethod` - Método de login (oauth, etc)
- `role` - Papel (user/admin)
- `lastSignedIn` - Último acesso

**Exemplo de Insert:**
```sql
INSERT INTO users (id, openId, name, email, loginMethod, role)
VALUES (
  'user_123',
  'oauth_456',
  'João Silva',
  'joao@example.com',
  'oauth',
  'user'
);
```

---

### 2. `conversations`
Histórico de conversas com IA

```sql
CREATE TABLE conversations (
  id VARCHAR(36) PRIMARY KEY,
  userId VARCHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_userId (userId),
  INDEX idx_createdAt (createdAt)
);
```

**Campos:**
- `id` - UUID único
- `userId` - Referência ao usuário
- `title` - Título da conversa
- `createdAt` - Data de criação
- `updatedAt` - Data de atualização

**Exemplo de Insert:**
```sql
INSERT INTO conversations (id, userId, title)
VALUES (
  'conv_123',
  'user_456',
  'Diagnóstico Empresa XYZ'
);
```

---

### 3. `messages`
Mensagens individuais de conversa

```sql
CREATE TABLE messages (
  id VARCHAR(36) PRIMARY KEY,
  conversationId VARCHAR(36) NOT NULL,
  role ENUM('user', 'assistant') NOT NULL,
  content LONGTEXT NOT NULL,
  citations JSON,
  riskLevel ENUM('low', 'medium', 'high', 'critical'),
  faithfulnessScore DECIMAL(3,2),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (conversationId) REFERENCES conversations(id) ON DELETE CASCADE,
  INDEX idx_conversationId (conversationId),
  INDEX idx_role (role)
);
```

**Campos:**
- `id` - UUID único
- `conversationId` - Referência à conversa
- `role` - user ou assistant
- `content` - Texto da mensagem
- `citations` - JSON com citações de documentos
- `riskLevel` - Classificação de risco
- `faithfulnessScore` - Score de qualidade (0-1)

**Exemplo de Insert:**
```sql
INSERT INTO messages (
  id, conversationId, role, content, riskLevel, faithfulnessScore
) VALUES (
  'msg_123',
  'conv_456',
  'assistant',
  'A melhor solução é...',
  'medium',
  0.92
);
```

---

### 4. `documents`
Documentos técnicos (FISPQs, fichas técnicas)

```sql
CREATE TABLE documents (
  id VARCHAR(36) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  documentType ENUM('FISPQ', 'technical_sheet', 'catalog', 'other'),
  supplierId VARCHAR(255),
  currentVersionId VARCHAR(36),
  status ENUM('draft', 'approved', 'archived') DEFAULT 'draft',
  createdBy VARCHAR(36) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (createdBy) REFERENCES users(id),
  INDEX idx_status (status),
  INDEX idx_documentType (documentType),
  INDEX idx_supplierId (supplierId)
);
```

**Campos:**
- `id` - UUID único
- `title` - Título do documento
- `description` - Descrição/resumo
- `documentType` - Tipo (FISPQ, ficha técnica, etc)
- `supplierId` - ID do fornecedor
- `currentVersionId` - Versão ativa
- `status` - draft/approved/archived
- `createdBy` - Usuário que fez upload

**Exemplo de Insert:**
```sql
INSERT INTO documents (
  id, title, documentType, status, createdBy
) VALUES (
  'doc_123',
  'FISPQ - Produto XYZ',
  'FISPQ',
  'approved',
  'user_456'
);
```

---

### 5. `document_versions`
Histórico versionado de documentos

```sql
CREATE TABLE document_versions (
  id VARCHAR(36) PRIMARY KEY,
  documentId VARCHAR(36) NOT NULL,
  versionNumber INT NOT NULL,
  storageKey VARCHAR(255) NOT NULL,
  storageUrl VARCHAR(255) NOT NULL,
  fileSize INT,
  mimeType VARCHAR(50),
  metadata JSON,
  approvalStatus ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  approvedBy VARCHAR(36),
  approvedAt TIMESTAMP NULL,
  rejectionReason TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (documentId) REFERENCES documents(id) ON DELETE CASCADE,
  FOREIGN KEY (approvedBy) REFERENCES users(id),
  UNIQUE KEY uk_document_version (documentId, versionNumber),
  INDEX idx_approvalStatus (approvalStatus)
);
```

**Campos:**
- `id` - UUID único
- `documentId` - Referência ao documento
- `versionNumber` - Número sequencial
- `storageKey` - Chave S3
- `storageUrl` - URL persistente
- `fileSize` - Tamanho do arquivo
- `mimeType` - Tipo MIME
- `metadata` - JSON com metadados
- `approvalStatus` - pending/approved/rejected
- `approvedBy` - Admin que aprovou
- `approvedAt` - Data de aprovação

---

### 6. `diagnostics`
Diagnósticos 360° estruturados

```sql
CREATE TABLE diagnostics (
  id VARCHAR(36) PRIMARY KEY,
  userId VARCHAR(36) NOT NULL,
  clientName VARCHAR(255) NOT NULL,
  area DECIMAL(10,2),
  footTraffic INT,
  currentProducts JSON,
  currentConsumption DECIMAL(10,2),
  currentCost DECIMAL(10,2),
  analysisChemical LONGTEXT,
  analysisHygiene LONGTEXT,
  analysisROI LONGTEXT,
  recommendations JSON,
  closingScript LONGTEXT,
  status ENUM('draft', 'completed', 'approved') DEFAULT 'draft',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_userId (userId),
  INDEX idx_status (status),
  INDEX idx_createdAt (createdAt)
);
```

**Campos:**
- `id` - UUID único
- `userId` - Consultor responsável
- `clientName` - Nome do cliente
- `area` - Área em m²
- `footTraffic` - Fluxo de pessoas/dia
- `currentProducts` - JSON array de produtos
- `currentConsumption` - Consumo em litros/mês
- `currentCost` - Custo em R$/mês
- `analysisChemical` - Análise do pilar Químico
- `analysisHygiene` - Análise do pilar Higiene
- `analysisROI` - Análise do pilar ROI
- `recommendations` - JSON array de recomendações
- `closingScript` - Script comercial gerado
- `status` - draft/completed/approved

---

### 7. `roi_calculations`
Cálculos de ROI persistidos

```sql
CREATE TABLE roi_calculations (
  id VARCHAR(36) PRIMARY KEY,
  diagnosticId VARCHAR(36) NOT NULL,
  costPerLiterDiluted DECIMAL(10,2),
  yield DECIMAL(10,2),
  monthlyConsumption DECIMAL(10,2),
  monthlySavings DECIMAL(10,2),
  paybackMonths DECIMAL(10,2),
  beforeCost DECIMAL(10,2),
  afterCost DECIMAL(10,2),
  savingsPercentage DECIMAL(5,2),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (diagnosticId) REFERENCES diagnostics(id) ON DELETE CASCADE,
  UNIQUE KEY uk_diagnostic (diagnosticId)
);
```

**Campos:**
- `id` - UUID único
- `diagnosticId` - Referência ao diagnóstico
- `costPerLiterDiluted` - Custo por litro diluído (R$)
- `yield` - Rendimento (m²/litro)
- `monthlyConsumption` - Consumo mensal (litros)
- `monthlySavings` - Economia mensal (R$)
- `paybackMonths` - Payback em meses
- `beforeCost` - Custo antes (R$/mês)
- `afterCost` - Custo depois (R$/mês)
- `savingsPercentage` - % de economia

---

### 8. `approvals`
Fluxo de aprovação de minutas críticas

```sql
CREATE TABLE approvals (
  id VARCHAR(36) PRIMARY KEY,
  messageId VARCHAR(36) NOT NULL,
  submittedBy VARCHAR(36) NOT NULL,
  submittedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  reviewedBy VARCHAR(36),
  reviewedAt TIMESTAMP NULL,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  reviewNotes TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (messageId) REFERENCES messages(id) ON DELETE CASCADE,
  FOREIGN KEY (submittedBy) REFERENCES users(id),
  FOREIGN KEY (reviewedBy) REFERENCES users(id),
  INDEX idx_status (status),
  INDEX idx_submittedAt (submittedAt)
);
```

**Campos:**
- `id` - UUID único
- `messageId` - Referência à mensagem
- `submittedBy` - Consultor que submeteu
- `submittedAt` - Data de submissão
- `reviewedBy` - Admin que revisou
- `reviewedAt` - Data de revisão
- `status` - pending/approved/rejected
- `reviewNotes` - Comentários do revisor

---

### 9. `audit_logs`
Auditoria completa de operações

```sql
CREATE TABLE audit_logs (
  id VARCHAR(36) PRIMARY KEY,
  userId VARCHAR(36) NOT NULL,
  action VARCHAR(50) NOT NULL,
  entityType VARCHAR(50),
  entityId VARCHAR(36),
  details JSON,
  ipAddress VARCHAR(45),
  userAgent VARCHAR(500),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (userId) REFERENCES users(id),
  INDEX idx_userId (userId),
  INDEX idx_action (action),
  INDEX idx_createdAt (createdAt),
  INDEX idx_entityType_entityId (entityType, entityId)
);
```

**Campos:**
- `id` - UUID único
- `userId` - Usuário que executou ação
- `action` - Tipo de ação (chat, upload, approval, etc)
- `entityType` - Tipo de entidade afetada
- `entityId` - ID da entidade
- `details` - JSON com informações adicionais
- `ipAddress` - IP do usuário
- `userAgent` - Navegador/cliente

---

## 🔗 Relacionamentos

```
users (1) ──────────── (N) conversations
  │                          │
  │                          └──── (N) messages
  │
  ├──────────── (N) documents
  │                    │
  │                    └──────── (N) document_versions
  │
  ├──────────── (N) diagnostics
  │                    │
  │                    └──────── (1) roi_calculations
  │
  ├──────────── (N) approvals
  │
  └──────────── (N) audit_logs
```

---

## 🔍 Queries Úteis

### 1. Listar conversas de um usuário com últimas mensagens
```sql
SELECT 
  c.id,
  c.title,
  c.createdAt,
  m.content as lastMessage,
  m.createdAt as lastMessageAt
FROM conversations c
LEFT JOIN messages m ON c.id = m.conversationId
WHERE c.userId = 'user_123'
AND m.id = (
  SELECT id FROM messages 
  WHERE conversationId = c.id 
  ORDER BY createdAt DESC 
  LIMIT 1
)
ORDER BY c.updatedAt DESC;
```

### 2. Contar mensagens por risco
```sql
SELECT 
  riskLevel,
  COUNT(*) as count
FROM messages
WHERE conversationId = 'conv_123'
GROUP BY riskLevel;
```

### 3. Listar documentos aprovados
```sql
SELECT 
  d.id,
  d.title,
  d.documentType,
  dv.versionNumber,
  dv.approvedAt,
  u.name as approvedBy
FROM documents d
JOIN document_versions dv ON d.currentVersionId = dv.id
LEFT JOIN users u ON dv.approvedBy = u.id
WHERE d.status = 'approved'
ORDER BY dv.approvedAt DESC;
```

### 4. Diagnósticos com maior ROI
```sql
SELECT 
  d.id,
  d.clientName,
  rc.monthlySavings,
  rc.paybackMonths,
  rc.savingsPercentage,
  d.createdAt
FROM diagnostics d
JOIN roi_calculations rc ON d.id = rc.diagnosticId
WHERE d.status = 'approved'
ORDER BY rc.monthlySavings DESC
LIMIT 10;
```

### 5. Aprovações pendentes
```sql
SELECT 
  a.id,
  a.messageId,
  u.name as submittedBy,
  m.content,
  m.riskLevel,
  a.submittedAt
FROM approvals a
JOIN users u ON a.submittedBy = u.id
JOIN messages m ON a.messageId = m.id
WHERE a.status = 'pending'
ORDER BY a.submittedAt ASC;
```

### 6. Auditoria por usuário e data
```sql
SELECT 
  al.id,
  al.action,
  al.entityType,
  al.details,
  al.ipAddress,
  al.createdAt
FROM audit_logs al
WHERE al.userId = 'user_123'
AND al.createdAt BETWEEN '2026-01-01' AND '2026-06-01'
ORDER BY al.createdAt DESC;
```

### 7. Documentos mais usados em citações
```sql
SELECT 
  d.id,
  d.title,
  COUNT(*) as citationCount
FROM documents d
JOIN messages m ON JSON_CONTAINS(m.citations, JSON_OBJECT('documentId', d.id))
GROUP BY d.id
ORDER BY citationCount DESC
LIMIT 10;
```

### 8. Usuários mais ativos
```sql
SELECT 
  u.id,
  u.name,
  COUNT(DISTINCT c.id) as conversationCount,
  COUNT(DISTINCT m.id) as messageCount,
  COUNT(DISTINCT d.id) as diagnosticCount
FROM users u
LEFT JOIN conversations c ON u.id = c.userId
LEFT JOIN messages m ON c.id = m.conversationId
LEFT JOIN diagnostics d ON u.id = d.userId
WHERE u.role = 'user'
GROUP BY u.id
ORDER BY messageCount DESC;
```

---

## ⚡ Performance

### Índices Essenciais
```sql
-- Autenticação
CREATE INDEX idx_users_openId ON users(openId);
CREATE INDEX idx_users_email ON users(email);

-- Conversas
CREATE INDEX idx_conversations_userId ON conversations(userId);
CREATE INDEX idx_messages_conversationId ON messages(conversationId);

-- Documentos
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_document_versions_approvalStatus ON document_versions(approvalStatus);

-- Diagnósticos
CREATE INDEX idx_diagnostics_userId ON diagnostics(userId);
CREATE INDEX idx_diagnostics_status ON diagnostics(status);

-- Auditoria
CREATE INDEX idx_audit_logs_userId ON audit_logs(userId);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_createdAt ON audit_logs(createdAt);
```

### Otimizações
```sql
-- Verificar índices
SHOW INDEX FROM users;

-- Analisar query
EXPLAIN SELECT * FROM conversations WHERE userId = 'user_123';

-- Otimizar tabela
OPTIMIZE TABLE conversations;

-- Verificar tamanho
SELECT 
  table_name,
  ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb
FROM information_schema.tables
WHERE table_schema = 'evolumix_prod'
ORDER BY size_mb DESC;
```

---

## 💾 Backup e Recovery

### Backup Manual
```bash
# Backup completo
mysqldump -u root -p evolumix_prod > backup_$(date +%Y%m%d).sql

# Backup com compressão
mysqldump -u root -p evolumix_prod | gzip > backup_$(date +%Y%m%d).sql.gz

# Backup apenas estrutura
mysqldump -u root -p --no-data evolumix_prod > schema_$(date +%Y%m%d).sql
```

### Restore
```bash
# Restaurar backup
mysql -u root -p evolumix_prod < backup_20260601.sql

# Restaurar backup comprimido
gunzip < backup_20260601.sql.gz | mysql -u root -p evolumix_prod
```

### Backup Automático (Cron)
```bash
# Adicionar ao crontab
0 2 * * * mysqldump -u root -p$MYSQL_PASSWORD evolumix_prod | gzip > /backups/evolumix_$(date +\%Y\%m\%d).sql.gz

# Manter apenas últimos 30 dias
0 3 * * * find /backups -name "evolumix_*.sql.gz" -mtime +30 -delete
```

---

**Última atualização:** 2026-06-01  
**Versão:** 3a694293
