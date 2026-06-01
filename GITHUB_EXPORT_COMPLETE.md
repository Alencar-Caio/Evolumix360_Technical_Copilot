# GitHub Export - Guia Completo

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Opção 1: Exportação via Manus](#opção-1-exportação-via-manus)
3. [Opção 2: Exportação Manual](#opção-2-exportação-manual)
4. [Pós-Exportação](#pós-exportação)
5. [Verificação](#verificação)

---

## 🎯 Visão Geral

Você tem 2 opções para exportar o projeto para GitHub:

| Opção | Vantagem | Desvantagem |
|-------|----------|------------|
| **Manus** | Automático, integrado | Requer autorização |
| **Manual** | Total controle | Mais passos |

**Recomendação:** Use Manus para facilidade e automação.

---

## 📤 Opção 1: Exportação via Manus

### Passo 1: Acessar Settings do Manus

1. No painel Manus, clique em **Settings** (engrenagem)
2. Procure por **GitHub** na seção de integrações
3. Clique em **Connect to GitHub**

### Passo 2: Autorizar Manus

1. Você será redirecionado para GitHub
2. Clique em **Authorize Manus**
3. Conceda permissões necessárias
4. Retornará ao painel Manus

### Passo 3: Configurar Exportação

1. Em **GitHub Settings**, selecione:
   - **Owner**: Seu username ou organização
   - **Repository Name**: `evolumix-360` (ou outro nome)
   - **Visibility**: `Private` (recomendado para código proprietário)

2. Clique em **Export to GitHub**

### Passo 4: Aguardar Conclusão

- Manus fará o push automático
- Pode levar 2-5 minutos
- Você receberá notificação quando concluir

### Passo 5: Verificar Repositório

1. Ir para https://github.com/seu-usuario/evolumix-360
2. Verificar se código está lá
3. Verificar se documentação está completa

---

## 📤 Opção 2: Exportação Manual

### Passo 1: Criar Repositório no GitHub

1. Ir para https://github.com/new
2. Preencher:
   - **Repository name**: `evolumix-360`
   - **Description**: "Evolumix 360 Technical Copilot - Professional diagnostic tool"
   - **Visibility**: `Private`
   - **Initialize**: Deixar desmarcado
3. Clique em **Create repository**

### Passo 2: Configurar Git Localmente

```bash
cd /home/ubuntu/cópia-de-evolumix-360-technical-copilot

# Adicionar remote
git remote add origin https://github.com/seu-usuario/evolumix-360.git

# Verificar
git remote -v
# Deve mostrar: origin https://github.com/seu-usuario/evolumix-360.git
```

### Passo 3: Preparar Arquivos

```bash
# Copiar .gitignore_github para .gitignore
cp .gitignore_github .gitignore

# Verificar se .env.local não será commitado
cat .gitignore | grep ".env"

# Remover .env.local do git (se foi commitado antes)
git rm --cached .env.local
```

### Passo 4: Fazer Commit Inicial

```bash
# Adicionar todos os arquivos
git add .

# Verificar o que será commitado
git status

# Commit
git commit -m "Initial commit: Evolumix 360 V3 with CI/CD, tests, and documentation"
```

### Passo 5: Push para GitHub

```bash
# Push para main
git branch -M main
git push -u origin main

# Verificar
# Ir para https://github.com/seu-usuario/evolumix-360
```

---

## 🔧 Pós-Exportação

### 1. Configurar GitHub Secrets

```bash
# Ir para: Settings → Secrets and variables → Actions

# Adicionar secrets:
DATABASE_URL=...
JWT_SECRET=...
GROQ_API_KEY=...
PINECONE_API_KEY=...
PINECONE_INDEX_NAME=...
PINECONE_HOST=...
RAILWAY_TOKEN=... (se usando Railway)
SENTRY_DSN=... (se usando Sentry)
```

### 2. Habilitar GitHub Actions

```bash
# Ir para: Actions
# Verificar se workflows aparecem
# Se não, clicar em "I understand my workflows, go ahead and enable them"
```

### 3. Proteger Branch Main

```bash
# Ir para: Settings → Branches
# Clique em "Add rule"
# Pattern: main
# Marcar:
# - Require pull request reviews before merging
# - Require status checks to pass before merging
# - Require branches to be up to date before merging
```

### 4. Configurar Proteção de Secrets

```bash
# Ir para: Settings → Security
# Verificar "Secret scanning"
# Habilitar se disponível
```

---

## ✅ Verificação

### Checklist Pós-Exportação

- [ ] Repositório criado no GitHub
- [ ] Código foi pushed
- [ ] Documentação está completa (50+ arquivos .md)
- [ ] LICENSE está presente
- [ ] .gitignore está configurado
- [ ] GitHub Secrets foram adicionados
- [ ] GitHub Actions está habilitado
- [ ] Workflows aparecem em "Actions"
- [ ] Branch main está protegido
- [ ] Primeira execução do CI/CD passou

### Verificar Workflows

```bash
# Ir para: Actions

# Deve mostrar:
# - Tests (test.yml)
# - Security (security.yml)
# - Deploy (deploy.yml)

# Clique em cada um para ver status
```

### Testar CI/CD

```bash
# 1. Fazer pequena mudança
echo "# Test" >> README.md

# 2. Commit e push
git add README.md
git commit -m "test: trigger CI/CD"
git push origin main

# 3. Ir para Actions
# 4. Verificar se workflow rodou
# 5. Deve passar todos os testes
```

---

## 🔐 Segurança Pós-Exportação

### Remover Dados Sensíveis

```bash
# Verificar se há secrets no histórico Git
git log -p | grep -i "password\|token\|key" | head -20

# Se encontrar, fazer rewrite
git filter-branch --force --index-filter \
  'git rm --cached --ignore-unmatch .env.local' \
  --prune-empty --tag-name-filter cat -- --all
```

### Configurar Deploy Keys

```bash
# Para deploy automático, adicionar SSH key
# GitHub → Settings → Deploy keys
# Adicionar chave pública do servidor de deploy
```

---

## 📊 Próximos Passos

### 1. Configurar Integração Contínua

```bash
# Verificar se testes passam
# GitHub → Actions → Tests

# Se falharem, verificar logs e corrigir
```

### 2. Configurar Deploy Automático

```bash
# Se usando Railway:
# 1. Conectar Railway ao GitHub
# 2. Selecionar repositório
# 3. Configurar variáveis de ambiente

# Se usando Render:
# 1. Conectar Render ao GitHub
# 2. Selecionar repositório
# 3. Configurar build command
```

### 3. Configurar Monitoring

```bash
# Adicionar Sentry
# 1. Criar projeto no Sentry
# 2. Adicionar SENTRY_DSN aos secrets
# 3. Verificar se eventos aparecem
```

---

## 🆘 Troubleshooting

### Problema: "Authentication failed"

**Solução:**
```bash
# Gerar novo token GitHub
# GitHub → Settings → Developer settings → Personal access tokens
# Gerar novo token com scopes: repo, workflow

# Configurar Git
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@example.com"

# Usar token como senha
git push origin main
# Username: seu-usuario
# Password: seu-token
```

### Problema: "Repository already exists"

**Solução:**
```bash
# Se repositório já existe, não crie novo
# Use:
git remote set-url origin https://github.com/seu-usuario/evolumix-360.git
git push -u origin main
```

### Problema: "Workflows não aparecem"

**Solução:**
```bash
# Verificar se arquivos estão em .github/workflows/
ls -la .github/workflows/

# Se não existem, copiar
mkdir -p .github/workflows
cp workflows/* .github/workflows/

# Commit e push
git add .github/workflows/
git commit -m "Add GitHub Actions workflows"
git push origin main
```

---

## 📞 Recursos

- [GitHub Docs](https://docs.github.com)
- [GitHub Actions](https://docs.github.com/en/actions)
- [GitHub Secrets](https://docs.github.com/en/actions/security-guides/encrypted-secrets)
- [Manus Integration](https://help.manus.im)

---

**Última atualização:** 2026-06-01  
**Versão:** 3.0.0
