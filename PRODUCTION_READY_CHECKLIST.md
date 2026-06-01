# Production Ready Checklist - Evolumix 360

## 📋 Índice
1. [Pré-Requisitos](#pré-requisitos)
2. [Exportação para GitHub](#exportação-para-github)
3. [Configuração de Feature Flags](#configuração-de-feature-flags)
4. [Configuração de Monitoring](#configuração-de-monitoring)
5. [Deploy em Produção](#deploy-em-produção)
6. [Pós-Deploy](#pós-deploy)

---

## ✅ Pré-Requisitos

- [ ] Conta GitHub criada
- [ ] Conta Sentry criada (https://sentry.io)
- [ ] Conta Unleash criada (https://app.unleash-hosted.com ou Docker instalado)
- [ ] Credenciais GROQ obtidas
- [ ] Credenciais Pinecone obtidas
- [ ] Banco de dados MySQL configurado
- [ ] Node.js 22+ instalado

---

## 📤 Exportação para GitHub

### Passo 1: Preparar Repositório

- [ ] Ler `GITHUB_EXPORT_COMPLETE.md`
- [ ] Escolher entre Manus (automático) ou Manual
- [ ] Ter username GitHub pronto

### Passo 2: Exportar Código

**Opção A: Via Manus (Recomendado)**
- [ ] Ir para Settings → GitHub
- [ ] Clique em "Connect to GitHub"
- [ ] Autorizar Manus
- [ ] Selecionar owner e nome do repositório
- [ ] Clique em "Export to GitHub"
- [ ] Aguardar 2-5 minutos

**Opção B: Manual**
- [ ] Criar repositório em https://github.com/new
- [ ] Executar: `git remote add origin https://github.com/seu-usuario/evolumix-360.git`
- [ ] Executar: `git push -u origin main`

### Passo 3: Verificar Exportação

- [ ] Repositório criado no GitHub
- [ ] Código foi pushed
- [ ] Documentação está completa (50+ arquivos .md)
- [ ] LICENSE está presente
- [ ] .gitignore está configurado

---

## 🚀 Configuração de Feature Flags

### Passo 1: Setup Unleash

- [ ] Ler `UNLEASH_SETUP.md`
- [ ] Escolher: Cloud ou Docker
- [ ] Criar conta/projeto

**Se Cloud:**
- [ ] Ir para https://app.unleash-hosted.com/
- [ ] Criar projeto `evolumix-360`
- [ ] Gerar API token

**Se Docker:**
- [ ] Criar `docker-compose.yml`
- [ ] Executar: `docker-compose up -d`
- [ ] Acessar http://localhost:4242
- [ ] Criar projeto `evolumix-360`
- [ ] Gerar API token

### Passo 2: Configurar Aplicação

- [ ] Adicionar `UNLEASH_URL` em .env.local
- [ ] Adicionar `UNLEASH_API_TOKEN` em .env.local
- [ ] Instalar: `pnpm add unleash-client`
- [ ] Verificar que `initializeFeatureFlags()` é chamado
- [ ] Testar localmente

### Passo 3: Criar Features

- [ ] Criar feature `copilot_chat`
- [ ] Criar feature `diagnostics_advanced`
- [ ] Criar feature `approvals_workflow`
- [ ] Ativar com 10% rollout
- [ ] Testar no dashboard

### Passo 4: Configurar GitHub Secrets

- [ ] Adicionar `UNLEASH_URL` em GitHub Secrets
- [ ] Adicionar `UNLEASH_API_TOKEN` em GitHub Secrets

---

## 📊 Configuração de Monitoring

### Passo 1: Setup Sentry

- [ ] Ler `SENTRY_INTEGRATION.md`
- [ ] Ir para https://sentry.io
- [ ] Criar conta
- [ ] Criar projeto Node.js
- [ ] Copiar DSN

### Passo 2: Configurar Aplicação

- [ ] Adicionar `SENTRY_DSN` em .env.local
- [ ] Instalar: `pnpm add @sentry/node @sentry/tracing`
- [ ] Verificar que `initSentry()` é chamado
- [ ] Testar captura de erros

### Passo 3: Configurar Alertas

- [ ] Ir para Sentry → Alerts
- [ ] Criar alerta para error rate > 5%
- [ ] Criar alerta para crash rate > 1%
- [ ] Integrar com Slack (opcional)
- [ ] Testar alerta

### Passo 4: Verificar Dashboard

- [ ] Acessar http://localhost:3000/admin/metrics
- [ ] Ver gráficos carregando
- [ ] Ver KPIs atualizando
- [ ] Ver alertas (se houver)

### Passo 5: Configurar GitHub Secrets

- [ ] Adicionar `SENTRY_DSN` em GitHub Secrets
- [ ] Adicionar `SENTRY_AUTH_TOKEN` em GitHub Secrets (opcional)

---

## 🚀 Deploy em Produção

### Passo 1: Escolher Plataforma

- [ ] Railway (recomendado)
- [ ] Render
- [ ] VPS próprio

### Passo 2: Preparar Deploy

- [ ] Ler `DEPLOYMENT_GUIDE.md`
- [ ] Ter credenciais da plataforma
- [ ] Ter domínio (opcional)

**Se Railway:**
- [ ] Criar conta em https://railway.app
- [ ] Conectar GitHub
- [ ] Selecionar repositório
- [ ] Configurar variáveis de ambiente

**Se Render:**
- [ ] Criar conta em https://render.com
- [ ] Conectar GitHub
- [ ] Selecionar repositório
- [ ] Configurar build command

**Se VPS:**
- [ ] Ter acesso SSH
- [ ] Ter Node.js 22+ instalado
- [ ] Ter MySQL instalado
- [ ] Executar `scripts/deploy.sh`

### Passo 3: Configurar Variáveis de Ambiente

- [ ] `DATABASE_URL` configurado
- [ ] `JWT_SECRET` configurado
- [ ] `GROQ_API_KEY` configurado
- [ ] `PINECONE_API_KEY` configurado
- [ ] `PINECONE_INDEX_NAME` configurado
- [ ] `PINECONE_HOST` configurado
- [ ] `UNLEASH_URL` configurado
- [ ] `UNLEASH_API_TOKEN` configurado
- [ ] `SENTRY_DSN` configurado
- [ ] `VITE_APP_ID` configurado
- [ ] `OAUTH_SERVER_URL` configurado

### Passo 4: Executar Deploy

**Railway:**
- [ ] Clique em "Deploy"
- [ ] Aguardar 5-10 minutos
- [ ] Verificar URL gerada

**Render:**
- [ ] Clique em "Deploy"
- [ ] Aguardar 10-15 minutos
- [ ] Verificar URL gerada

**VPS:**
- [ ] Executar: `./scripts/deploy.sh`
- [ ] Aguardar conclusão
- [ ] Verificar logs

### Passo 5: Verificar Deploy

- [ ] Acessar URL de produção
- [ ] Fazer login
- [ ] Testar chat com IA
- [ ] Testar diagnósticos
- [ ] Verificar se erros aparecem no Sentry

---

## 📋 Pós-Deploy

### Passo 1: Configurar Domínio (Opcional)

- [ ] Comprar domínio (Namecheap, GoDaddy, etc)
- [ ] Configurar DNS apontando para deploy
- [ ] Aguardar propagação (24h)
- [ ] Testar acesso via domínio

### Passo 2: Configurar SSL/HTTPS

- [ ] Railway/Render: Automático
- [ ] VPS: Usar Let's Encrypt

```bash
# VPS - Let's Encrypt
sudo apt-get install certbot
sudo certbot certonly --standalone -d seu-dominio.com
```

### Passo 3: Monitoramento Contínuo

- [ ] Acessar dashboard Sentry diariamente
- [ ] Revisar alertas
- [ ] Verificar performance
- [ ] Verificar taxa de erro

### Passo 4: Rollout Gradual de Features

- [ ] Começar com 10% de usuários
- [ ] Monitorar por 24h
- [ ] Aumentar para 25%
- [ ] Monitorar por 24h
- [ ] Aumentar para 50%
- [ ] Monitorar por 24h
- [ ] Aumentar para 100%

### Passo 5: Backup e Recuperação

- [ ] Configurar backup automático do banco
- [ ] Testar restauração de backup
- [ ] Documentar procedimento de recuperação
- [ ] Ter plano de rollback

---

## 🎯 Checklist Final

- [ ] GitHub: Repositório criado e protegido
- [ ] Feature Flags: Unleash configurado e testado
- [ ] Monitoring: Sentry configurado e alertas ativos
- [ ] Dashboard: Métricas visíveis em /admin/metrics
- [ ] CI/CD: GitHub Actions rodando com sucesso
- [ ] Deploy: Aplicação rodando em produção
- [ ] Domínio: Acessível via domínio (se configurado)
- [ ] SSL: HTTPS funcionando
- [ ] Backup: Configurado e testado
- [ ] Documentação: Completa e atualizada

---

## 📞 Recursos

| Recurso | Link |
|---------|------|
| GitHub Export | GITHUB_EXPORT_COMPLETE.md |
| Feature Flags | FEATURE_FLAGS.md, UNLEASH_SETUP.md |
| Monitoring | SENTRY_INTEGRATION.md, MONITORING_SETUP.md |
| Deployment | DEPLOYMENT_GUIDE.md |
| Troubleshooting | TROUBLESHOOTING.md, TROUBLESHOOTING_ADVANCED.md |

---

## 🚀 Próximos Passos Após Deploy

1. **Monitorar Performance** - Acompanhar métricas diariamente
2. **Coletar Feedback** - Usuários em produção
3. **Iterar Features** - Baseado em feedback
4. **Escalar Infraestrutura** - Se necessário
5. **Documentar Lições** - Para futuras melhorias

---

**Última atualização:** 2026-06-01  
**Versão:** 3.0.0  
**Status:** ✅ Production Ready
