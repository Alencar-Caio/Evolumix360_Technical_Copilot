# GitHub Secrets - Configuração para CI/CD

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Secrets Necessários](#secrets-necessários)
3. [Como Configurar](#como-configurar)
4. [Validação](#validação)
5. [Troubleshooting](#troubleshooting)

---

## 🎯 Visão Geral

GitHub Secrets são variáveis de ambiente criptografadas que o GitHub Actions usa para fazer deploy e executar testes. Eles garantem que credenciais sensíveis não sejam expostas no código.

### Segurança
- ✅ Criptografados em repouso
- ✅ Mascarados em logs
- ✅ Acessíveis apenas em workflows
- ✅ Auditáveis

---

## 🔐 Secrets Necessários

### Para Testes (CI/CD)

| Secret | Valor | Descrição |
|--------|-------|-----------|
| `DATABASE_URL` | `mysql://root:password@localhost:3306/evolumix_test` | Banco de dados para testes |
| `JWT_SECRET` | Chave aleatória 32+ caracteres | Secret para JWT (gerar novo) |
| `GROQ_API_KEY` | Sua chave GROQ | Para testes de LLM |
| `PINECONE_API_KEY` | Sua chave Pinecone | Para testes de RAG |
| `PINECONE_INDEX_NAME` | `evolumix-test` | Índice de teste |
| `PINECONE_HOST` | URL do Pinecone | Host do Pinecone |

### Para Deploy (Produção)

| Secret | Valor | Descrição |
|--------|-------|-----------|
| `RAILWAY_TOKEN` | Token do Railway | Para deploy automático |
| `RENDER_DEPLOY_KEY` | Deploy key do Render | Para deploy no Render |
| `VPS_HOST` | IP ou domínio do VPS | Host do servidor |
| `VPS_USER` | Usuário SSH do VPS | Usuário para SSH |
| `VPS_KEY` | Chave SSH privada | Para autenticação SSH |

### Para Monitoramento

| Secret | Valor | Descrição |
|--------|-------|-----------|
| `SENTRY_DSN` | DSN do Sentry | Para error tracking |
| `SENTRY_AUTH_TOKEN` | Token de autenticação | Para upload de sourcemaps |

---

## 🔧 Como Configurar

### Passo 1: Acessar Settings do Repositório

1. Ir para seu repositório no GitHub
2. Clique em **Settings** (engrenagem)
3. No menu lateral, clique em **Secrets and variables** → **Actions**

### Passo 2: Criar Novo Secret

1. Clique em **New repository secret**
2. Preencha:
   - **Name**: Nome do secret (ex: `GROQ_API_KEY`)
   - **Secret**: Valor criptografado
3. Clique em **Add secret**

### Passo 3: Adicionar Todos os Secrets

Repita o processo para cada secret necessário:

```bash
# Gerar JWT_SECRET seguro
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Exemplo: Configurar GROQ_API_KEY

1. Ir para https://console.groq.com
2. Copiar sua API key
3. No GitHub, criar secret `GROQ_API_KEY` com esse valor
4. Pronto! O CI/CD pode usar `${{ secrets.GROQ_API_KEY }}`

---

## ✅ Validação

### Verificar se Secrets Estão Configurados

```bash
# No seu repositório local
git push origin main

# Ir para Actions no GitHub
# Verificar se os testes rodaram com sucesso
```

### Verificar Logs do CI/CD

1. Ir para **Actions** no GitHub
2. Clique no workflow mais recente
3. Verifique se os testes passaram

**Nota:** Secrets são mascarados nos logs (aparecem como `***`)

---

## 🔍 Troubleshooting

### Problema: "Secret not found"

**Solução:**
1. Verificar se o nome do secret está correto
2. Verificar se está em MAIÚSCULAS
3. Verificar se foi criado no repositório correto

### Problema: Testes falhando com "GROQ_API_KEY not found"

**Solução:**
1. Verificar se o secret foi criado
2. Verificar se a chave GROQ é válida
3. Fazer commit e push para triggerar novo workflow

### Problema: Deploy falhando com "RAILWAY_TOKEN invalid"

**Solução:**
1. Gerar novo token no Railway
2. Atualizar secret no GitHub
3. Fazer push para triggerar deploy

### Problema: "Insufficient permissions"

**Solução:**
1. Verificar se o token tem permissões corretas
2. Para Railway: verificar se token é do tipo "API Token"
3. Para SSH: verificar se chave privada tem permissões 600

---

## 📝 Checklist de Configuração

- [ ] `DATABASE_URL` configurado
- [ ] `JWT_SECRET` gerado e configurado
- [ ] `GROQ_API_KEY` configurado
- [ ] `PINECONE_API_KEY` configurado
- [ ] `PINECONE_INDEX_NAME` configurado
- [ ] `PINECONE_HOST` configurado
- [ ] `RAILWAY_TOKEN` configurado (se usando Railway)
- [ ] `SENTRY_DSN` configurado (se usando Sentry)
- [ ] Testes passando no CI/CD
- [ ] Deploy automático funcionando

---

## 🔄 Rotação de Secrets

### Quando Rotacionar
- Mensalmente (boa prática)
- Após exposição acidental
- Após saída de desenvolvedor
- Após mudança de plataforma

### Como Rotacionar

1. Gerar novo secret
2. Atualizar no GitHub
3. Fazer push para triggerar novo workflow
4. Verificar se tudo funciona
5. Revogar secret antigo na plataforma original

---

## 🔐 Boas Práticas

✅ **Faça:**
- Use secrets para todas as credenciais
- Rotacione secrets regularmente
- Use nomes descritivos
- Documente qual secret é para qual plataforma
- Revogue secrets não utilizados

❌ **Não faça:**
- Commitar secrets no código
- Usar a mesma chave em dev/staging/prod
- Compartilhar secrets via chat/email
- Deixar secrets expirados

---

## 📞 Suporte

Se tiver dúvidas sobre GitHub Secrets:
- [Documentação oficial](https://docs.github.com/en/actions/security-guides/encrypted-secrets)
- [GitHub Actions best practices](https://docs.github.com/en/actions/guides)

---

**Última atualização:** 2026-06-01  
**Versão:** 3.0.0
