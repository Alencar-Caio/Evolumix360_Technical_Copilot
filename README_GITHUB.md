# Evolumix 360 Technical Copilot - V3 Production Ready

> **Sistema de Diagnóstico Técnico Inteligente para Consultores de Higiene Profissional**

![Version](https://img.shields.io/badge/version-3.0.0-blue)
![License](https://img.shields.io/badge/license-Proprietary-red)
![Status](https://img.shields.io/badge/status-Production%20Ready-green)

---

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Features](#features)
- [Stack Tecnológico](#stack-tecnológico)
- [Quick Start](#quick-start)
- [Deployment](#deployment)
- [Documentação](#documentação)
- [Propriedade Intelectual](#propriedade-intelectual)
- [Suporte](#suporte)

---

## 🎯 Visão Geral

**Evolumix 360** é uma plataforma de diagnóstico técnico integrada que combina:

- **IA Técnica** com LLM GROQ para respostas baseadas em documentos
- **RAG Semântico** com Pinecone para busca inteligente em 185+ documentos
- **Análise Estruturada** dos 3 pilares: Químico, Higiene, ROI
- **Cálculos Precisos** de economia e ROI
- **Fluxo de Aprovações** com detecção automática de risco
- **Auditoria Completa** com logs imutáveis para conformidade

### Usuários Alvo
- 👨‍💼 Consultores de higiene profissional
- 🏢 Empresas de limpeza industrial
- 🔬 Fabricantes de produtos químicos
- 📊 Equipes de vendas técnicas

---

## ✨ Features

### 🏠 Landpage
- Apresentação dos 3 pilares
- Call-to-action para diagnóstico
- Autenticação OAuth integrada
- Responsivo e otimizado para conversão

### 💬 Chat Técnico com RAG
- Conversa em tempo real com IA
- Busca semântica em 185+ documentos
- Citações automáticas de fontes
- Detecção de alucinações
- Histórico persistido

### 📊 Diagnóstico 360°
- Análise estruturada em 3 pilares
- Cálculos de ROI automáticos
- Recomendações lastreadas
- Script comercial gerado automaticamente
- Exportação de relatórios

### 📄 Gerenciador de Documentos
- Upload de PDFs (FISPQ, fichas técnicas)
- Indexação automática no Pinecone
- Versionamento de documentos
- Busca semântica integrada

### ✅ Sistema de Aprovações
- Fluxo de revisão com bloqueio por risco
- Detecção automática de risco (LOW/MEDIUM/HIGH/CRITICAL)
- Histórico de aprovações
- Notificações em tempo real

### 📋 Auditoria Completa
- Logs imutáveis de todas as ações
- Rastreamento de usuário, timestamp, ação
- Conformidade com LGPD/GDPR
- Exportação de relatórios

### 👤 Admin Panel
- Gestão de usuários
- Configuração de sistema
- Monitoramento de performance
- Gestão de documentos

---

## 🛠️ Stack Tecnológico

### Frontend
- **React 19** - UI moderna com hooks
- **Tailwind CSS 4** - Estilização responsiva
- **shadcn/ui** - Componentes profissionais
- **tRPC** - Type-safe RPC client
- **Wouter** - Roteamento leve
- **Framer Motion** - Animações suaves

### Backend
- **Express 4** - Servidor HTTP
- **tRPC 11** - RPC type-safe
- **Drizzle ORM** - Query builder type-safe
- **MySQL/TiDB** - Banco de dados relacional
- **JWT** - Autenticação stateless

### Integrações Externas
- **GROQ API** - LLM para chat técnico
- **Pinecone** - Vector database para RAG
- **OAuth 2.0** - Autenticação
- **AWS S3** - Armazenamento de arquivos
- **Google Maps API** - Integração de mapas

---

## 🚀 Quick Start

### Pré-requisitos
- Node.js 22.13.0+
- pnpm 10.4.1+
- MySQL 8.0+ ou TiDB
- Git

### Instalação Local

```bash
# 1. Clonar repositório
git clone https://github.com/seu-usuario/evolumix-360.git
cd evolumix-360

# 2. Instalar dependências
pnpm install

# 3. Configurar variáveis de ambiente
cp .env.example .env.local

# 4. Editar .env.local com suas credenciais
nano .env.local

# 5. Setup do banco de dados
pnpm drizzle-kit generate
pnpm drizzle-kit migrate

# 6. Iniciar servidor de desenvolvimento
pnpm run dev

# 7. Acessar em http://localhost:3000
```

### Variáveis de Ambiente Necessárias

```env
# Database
DATABASE_URL=mysql://root:password@localhost:3306/evolumix_dev

# Authentication
JWT_SECRET=seu-secret-aleatorio-min-32-chars
VITE_APP_ID=seu-app-id-oauth
OAUTH_SERVER_URL=https://seu-oauth-provider.com
VITE_OAUTH_PORTAL_URL=https://seu-oauth-portal.com

# LLM (GROQ)
GROQ_API_KEY=gsk_seu-groq-api-key

# RAG (Pinecone)
PINECONE_API_KEY=pcsk_seu-pinecone-key
PINECONE_INDEX_NAME=evolumix-documents
PINECONE_HOST=https://seu-host-pinecone.svc.pinecone.io

# Storage (S3)
AWS_ACCESS_KEY_ID=sua-access-key
AWS_SECRET_ACCESS_KEY=sua-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=seu-bucket-name

# Frontend
VITE_APP_TITLE=Evolumix 360 Technical Copilot
VITE_FRONTEND_FORGE_API_KEY=sua-chave-frontend
VITE_FRONTEND_FORGE_API_URL=https://api.seu-provider.com

# Owner Info
OWNER_NAME=Seu Nome
OWNER_OPEN_ID=seu-open-id
```

---

## 📦 Deployment

### Opção 1: Railway (Recomendado)
```bash
# 1. Conectar repositório em https://railway.app
# 2. Railway detecta Node.js automaticamente
# 3. Adicionar MySQL service
# 4. Configurar variáveis de ambiente
# 5. Deploy automático em cada push
```

### Opção 2: Render
```bash
# 1. Conectar repositório em https://render.com
# 2. Configurar build command: pnpm install && pnpm build
# 3. Configurar start command: pnpm start
# 4. Adicionar PostgreSQL service
# 5. Configurar variáveis de ambiente
```

### Opção 3: VPS (DigitalOcean, Linode, etc.)
Veja `DEPLOYMENT_GUIDE.md` para instruções completas

---

## 📚 Documentação

| Documento | Descrição |
|-----------|-----------|
| **ARCHITECTURE.md** | Arquitetura técnica, componentes e fluxos de dados |
| **DEPLOYMENT_GUIDE.md** | Guia completo de deployment em produção |
| **KNOWLEDGE_TRANSFER.md** | Transferência de conhecimento e lógica de negócio |
| **API.md** | Documentação de APIs e endpoints tRPC |
| **DATABASE.md** | Schema do banco de dados e queries |

---

## 🔐 Propriedade Intelectual

### Licença
Este projeto é **propriedade exclusiva** de Caio de Alencar. Todos os direitos reservados.

**Licença:** Proprietary - Veja `LICENSE` para detalhes completos

### Direitos de Uso
- ✅ Usar em produção
- ✅ Modificar para suas necessidades
- ✅ Fazer backup e cópias
- ✅ Vender como serviço
- ❌ Redistribuir código-fonte
- ❌ Usar para fins comerciais sem permissão
- ❌ Remover atribuições de propriedade

### Atribuição
Qualquer uso comercial deve incluir:
```
Desenvolvido com Evolumix 360 Technical Copilot
© 2026 Caio de Alencar. Todos os direitos reservados.
```

---

## 🏗️ Estrutura do Projeto

```
evolumix-360/
├── client/                    # Frontend React
│   ├── src/
│   │   ├── pages/            # Páginas principais
│   │   ├── components/       # Componentes reutilizáveis
│   │   ├── contexts/         # React contexts
│   │   ├── hooks/            # Custom hooks
│   │   ├── lib/              # Utilitários
│   │   └── App.tsx           # Roteamento principal
│   └── index.html            # HTML entry point
│
├── server/                    # Backend Express + tRPC
│   ├── routers/              # tRPC routers
│   │   ├── auth.ts           # Autenticação
│   │   ├── copilot.ts        # Chat com RAG
│   │   ├── diagnostics.ts    # Diagnósticos
│   │   ├── documents.ts      # Gerenciador de docs
│   │   ├── approvals.ts      # Sistema de aprovações
│   │   ├── audit.ts          # Auditoria
│   │   └── admin.ts          # Admin panel
│   ├── db.ts                 # Query helpers
│   ├── storage.ts            # S3 helpers
│   └── _core/                # Framework plumbing
│
├── drizzle/                   # Database schema
│   ├── schema.ts             # Tabelas e tipos
│   └── migrations/           # SQL migrations
│
├── shared/                    # Código compartilhado
│   └── types.ts              # Tipos TypeScript
│
├── ARCHITECTURE.md           # Documentação técnica
├── DEPLOYMENT_GUIDE.md       # Guia de deployment
├── KNOWLEDGE_TRANSFER.md     # Transferência de conhecimento
├── LICENSE                   # Licença proprietary
└── README.md                 # Este arquivo
```

---

## 🔄 Workflow de Desenvolvimento

### 1. Adicionar Nova Feature

```bash
# 1. Criar branch
git checkout -b feature/nova-feature

# 2. Atualizar schema (se necessário)
# Editar drizzle/schema.ts
pnpm drizzle-kit generate

# 3. Aplicar migration
# Executar SQL gerado no banco

# 4. Criar query helper (server/db.ts)
# Adicionar função para buscar dados

# 5. Criar tRPC router (server/routers/feature.ts)
# Definir procedures

# 6. Criar componente UI (client/src/pages/Feature.tsx)
# Usar trpc hooks para chamar backend

# 7. Testar localmente
pnpm run dev

# 8. Fazer commit
git add .
git commit -m "feat: adicionar nova feature"

# 9. Push e criar PR
git push origin feature/nova-feature
```

### 2. Testar Localmente

```bash
# Iniciar servidor de desenvolvimento
pnpm run dev

# Rodar testes
pnpm test

# Build de produção
pnpm run build

# Verificar tipos
pnpm type-check
```

### 3. Deploy para Produção

```bash
# 1. Fazer commit de todas as mudanças
git add .
git commit -m "release: v3.1.0"

# 2. Push para main
git push origin main

# 3. Plataforma de deploy faz deploy automático
# (Railway, Render, etc.)

# 4. Verificar logs
pm2 logs evolumix-360

# 5. Testar em produção
curl https://seu-dominio.com/health
```

---

## 🐛 Troubleshooting

### Erro: "Cannot find module"
```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Erro: "Database connection failed"
```bash
# Verificar conexão
mysql -u root -p -h localhost -e "SELECT 1;"

# Verificar DATABASE_URL
echo $DATABASE_URL
```

### Erro: "GROQ API key invalid"
```bash
# Regenerar chave em console.groq.com
# Atualizar em .env.local
```

### Erro: "Pinecone index not found"
```bash
# Listar índices
curl -H "Api-Key: $PINECONE_API_KEY" https://api.pinecone.io/indexes

# Criar novo índice se necessário
```

---

## 📊 Performance

### Métricas Alvo
- Latência P95: < 500ms
- Disponibilidade: > 99.9%
- Taxa de erro: < 0.1%
- Throughput: > 1000 req/s

### Monitoramento
```bash
# Verificar logs
tail -f /var/log/evolumix/error.log

# Monitorar performance
pm2 monit

# Verificar banco de dados
SHOW PROCESSLIST;
```

---

## 🤝 Contribuindo

Este é um projeto proprietário. Contribuições externas não são aceitas.

Para sugestões ou bugs, entre em contato com o proprietário.

---

## 📞 Suporte

**Proprietário:** Caio de Alencar  
**Email:** caiodealencar.contato@gmail.com  
**Admin:** evolumixrca12@gmail.com  

**Documentação:**
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Arquitetura técnica
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) - Guia de deployment
- [KNOWLEDGE_TRANSFER.md](./KNOWLEDGE_TRANSFER.md) - Transferência de conhecimento

---

## 📄 Licença

```
Copyright © 2026 Caio de Alencar

Todos os direitos reservados. Este software é propriedade exclusiva
de Caio de Alencar. Qualquer uso, reprodução ou distribuição sem
permissão expressa é proibido.

Para licenças comerciais, entre em contato com o proprietário.
```

---

## 🎉 Agradecimentos

Desenvolvido com:
- React 19
- tRPC 11
- Tailwind CSS 4
- GROQ API
- Pinecone
- Drizzle ORM

---

**Versão:** 3.0.0  
**Status:** Production Ready  
**Última atualização:** 2026-06-01  
**Proprietário:** Caio de Alencar  
**Todos os direitos reservados © 2026**
