# Unleash Server Setup - Guia Completo

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Opção 1: Unleash Cloud](#opção-1-unleash-cloud)
3. [Opção 2: Self-Hosted Docker](#opção-2-self-hosted-docker)
4. [Configuração do Projeto](#configuração-do-projeto)
5. [Criar Features](#criar-features)
6. [Testes](#testes)

---

## 🎯 Visão Geral

**Unleash** é um servidor de feature flags que permite:
- ✅ Controlar features sem redeploy
- ✅ Rollout gradual (%)
- ✅ A/B testing
- ✅ Rollback instantâneo

### 2 Opções de Deploy

| Opção | Custo | Setup | Manutenção |
|-------|-------|-------|-----------|
| **Cloud** | Pago | 5 min | Nenhuma |
| **Docker** | Grátis | 15 min | Mínima |

---

## ☁️ Opção 1: Unleash Cloud

### Passo 1: Criar Conta

1. Ir para https://app.unleash-hosted.com/
2. Clique em **Sign Up**
3. Preencha:
   - Email
   - Senha
   - Nome da organização
4. Confirme email

### Passo 2: Criar Projeto

1. Clique em **Create new project**
2. Preencha:
   - **Project name**: `evolumix-360`
   - **Project key**: `evolumix-360`
   - **Description**: "Evolumix 360 Technical Copilot"
3. Clique em **Create**

### Passo 3: Gerar API Token

1. Vá para **Settings** → **API tokens**
2. Clique em **Create new token**
3. Preencha:
   - **Name**: `evolumix-360-token`
   - **Type**: `Client`
   - **Project**: `evolumix-360`
4. Copie o token

### Passo 4: Configurar Variáveis de Ambiente

```bash
# .env.local
UNLEASH_URL=https://app.unleash-hosted.com/api
UNLEASH_API_TOKEN=seu-token-aqui
```

### Passo 5: Testar Conexão

```bash
# Testar
curl -X GET https://app.unleash-hosted.com/api/client/features \
  -H "Authorization: Bearer seu-token-aqui"

# Deve retornar JSON com features
```

---

## 🐳 Opção 2: Self-Hosted Docker

### Passo 1: Instalar Docker

```bash
# macOS
brew install docker

# Linux
sudo apt-get install docker.io

# Windows
# Baixar Docker Desktop: https://www.docker.com/products/docker-desktop
```

### Passo 2: Criar docker-compose.yml

```yaml
# docker-compose.yml
version: '3.8'

services:
  unleash:
    image: unleashorg/unleash-server:latest
    ports:
      - "4242:4242"
    environment:
      - DATABASE_URL=postgres://unleash:unleash@postgres:5432/unleash
      - UNLEASH_URL=http://localhost:4242
      - UNLEASH_API_URL=http://localhost:4242/api
    depends_on:
      - postgres
    volumes:
      - unleash-data:/var/lib/unleash

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=unleash
      - POSTGRES_PASSWORD=unleash
      - POSTGRES_DB=unleash
    volumes:
      - postgres-data:/var/lib/postgresql/data

volumes:
  unleash-data:
  postgres-data:
```

### Passo 3: Iniciar Containers

```bash
# Criar arquivo docker-compose.yml
# Depois:
docker-compose up -d

# Verificar status
docker-compose ps

# Ver logs
docker-compose logs -f unleash
```

### Passo 4: Acessar Unleash

1. Abrir http://localhost:4242
2. Login padrão:
   - **Email**: admin@unleash.run
   - **Senha**: unleash4all

### Passo 5: Mudar Senha Padrão

1. Clique em **Settings** → **Users**
2. Clique em usuário admin
3. Clique em **Change password**
4. Digite nova senha

### Passo 6: Criar Projeto

1. Clique em **Projects** → **Create new project**
2. Preencha:
   - **Project name**: `evolumix-360`
   - **Project key**: `evolumix-360`
3. Clique em **Create**

### Passo 7: Gerar API Token

1. Vá para **Settings** → **API tokens**
2. Clique em **Create new token**
3. Preencha:
   - **Name**: `evolumix-360-token`
   - **Type**: `Client`
4. Copie o token

### Passo 8: Configurar Variáveis de Ambiente

```bash
# .env.local
UNLEASH_URL=http://localhost:4242/api
UNLEASH_API_TOKEN=seu-token-aqui
```

---

## ⚙️ Configuração do Projeto

### Instalar Dependência

```bash
pnpm add unleash-client
```

### Inicializar no Servidor

```typescript
// server/_core/index.ts
import { initializeFeatureFlags } from './featureFlags';

// PRIMEIRA COISA
initializeFeatureFlags();

// ... resto do código
```

### Testar Conexão

```bash
# Logs devem mostrar:
# [Feature Flags] Unleash initialized

# Se houver erro:
# [Feature Flags] Failed to connect to Unleash
```

---

## 🚀 Criar Features

### Via Dashboard Unleash

1. Abrir http://localhost:4242 (ou cloud)
2. Ir para seu projeto
3. Clique em **Create feature toggle**
4. Preencha:
   - **Name**: `copilot_chat`
   - **Description**: "Chat com IA"
   - **Type**: `Release`
5. Clique em **Create**

### Configurar Estratégia

1. Clique na feature criada
2. Vá para **Strategies**
3. Clique em **Add strategy**
4. Selecione **Percentage rollout**
5. Configure:
   - **Percentage**: 10 (para começar com 10%)
6. Clique em **Add strategy**

### Ativar Feature

1. Clique no toggle **ON/OFF**
2. Feature está ativa para 10% dos usuários

### Aumentar Rollout

```
Dia 1: 10%
Dia 2: 25%
Dia 3: 50%
Dia 4: 100%
```

---

## 🧪 Testes

### Testar Localmente

```bash
# 1. Iniciar servidor
pnpm dev

# 2. Abrir http://localhost:3000

# 3. Fazer requisição que usa feature flag
# Deve funcionar se feature está ativa

# 4. Desativar feature no Unleash
# Deve falhar ou usar fallback
```

### Testar com cURL

```bash
# Obter features
curl -X GET http://localhost:4242/api/client/features \
  -H "Authorization: Bearer seu-token-aqui"

# Deve retornar:
# {
#   "version": 1,
#   "features": [
#     {
#       "name": "copilot_chat",
#       "enabled": true,
#       "strategies": [...]
#     }
#   ]
# }
```

---

## 🔐 Segurança

### Proteger Unleash

```bash
# 1. Mudar senha padrão (já feito acima)

# 2. Habilitar HTTPS (se self-hosted)
# Usar nginx ou Caddy como proxy reverso

# 3. Restringir acesso por IP
# Firewall ou security group

# 4. Usar tokens com permissões mínimas
# Criar token apenas para leitura
```

### Tokens por Ambiente

```
Development: Token com permissões totais
Staging: Token com permissões de leitura
Production: Token com permissões de leitura
```

---

## 📊 Monitoramento

### Ver Métricas

1. Dashboard Unleash
2. Vá para seu projeto
3. Clique em **Metrics**
4. Ver:
   - Quantos usuários têm acesso
   - Taxa de ativação
   - Histórico

---

## 🆘 Troubleshooting

### Problema: "Connection refused"

**Solução:**
```bash
# Se usando Docker:
docker-compose ps
# Deve mostrar unleash rodando

# Se não estiver:
docker-compose up -d

# Verificar logs:
docker-compose logs unleash
```

### Problema: "Invalid token"

**Solução:**
```bash
# 1. Verificar se token está correto
# 2. Gerar novo token
# 3. Atualizar .env.local
# 4. Reiniciar servidor
```

### Problema: "Feature não aparece"

**Solução:**
```bash
# 1. Verificar se feature foi criada no Unleash
# 2. Verificar se está ativada (toggle ON)
# 3. Verificar se estratégia está configurada
# 4. Aguardar 30 segundos para cache atualizar
```

---

## 📞 Recursos

- [Unleash Docs](https://docs.getunleash.io/)
- [Unleash Cloud](https://app.unleash-hosted.com/)
- [Docker Hub](https://hub.docker.com/r/unleashorg/unleash-server)
- [GitHub](https://github.com/Unleash/unleash)

---

**Última atualização:** 2026-06-01  
**Versão:** 3.0.0
