# Runbook - Guia de Operações

## 📋 Índice
1. [Operações Diárias](#operações-diárias)
2. [Troubleshooting](#troubleshooting)
3. [Escalar Infraestrutura](#escalar-infraestrutura)
4. [Rollback](#rollback)
5. [Recuperação de Falhas](#recuperação-de-falhas)
6. [Checklist de Saúde](#checklist-de-saúde)

---

## 📅 Operações Diárias

### Manhã (08:00)

**1. Verificar Saúde do Sistema**

```bash
# Verificar status da aplicação
curl -s https://evolumix360.manus.space/health | jq .

# Deve retornar: { "status": "ok" }
```

**2. Revisar Alertas**

```bash
# Acessar Sentry
# https://sentry.io/organizations/evolumix/issues/

# Verificar:
# - Taxa de erro (deve estar < 1%)
# - Crashes (deve estar 0)
# - Performance (P95 < 2s)
```

**3. Verificar Backups**

```bash
# Verificar se backup foi feito
./scripts/check-backups.sh

# Deve retornar: ✓ Backup OK
```

### Tarde (14:00)

**1. Revisar Métricas**

```bash
# Acessar Dashboard
# https://evolumix360.manus.space/admin/metrics

# Verificar:
# - Usuários ativos
# - Taxa de erro
# - Latência
# - Throughput
```

**2. Verificar Feature Flags**

```bash
# Acessar Unleash
# https://app.unleash-hosted.com/

# Verificar:
# - Rollout de features
# - Nenhuma feature com erro
```

### Noite (18:00)

**1. Preparar Relatório Diário**

```bash
# Coletar métricas
# - Usuários únicos
# - Requisições totais
# - Erros
# - Performance

# Enviar para stakeholders
```

**2. Verificar Logs**

```bash
# Verificar logs de erro
tail -100 .manus-logs/devserver.log | grep -i error

# Se houver erros, investigar
```

---

## 🔧 Troubleshooting

### Problema: Taxa de Erro Alta (> 5%)

**Passo 1: Identificar Causa**

```bash
# Acessar Sentry
# https://sentry.io/organizations/evolumix/issues/

# Procurar por:
# - Erros recentes
# - Padrão de erro
# - Stack trace
```

**Passo 2: Verificar Dependências**

```bash
# Verificar status de GROQ
curl -s https://api.groq.com/health

# Verificar status de Pinecone
curl -s https://api.pinecone.io/health

# Verificar banco de dados
mysql -u root -p$MYSQL_PASSWORD -e "SELECT 1"
```

**Passo 3: Verificar Logs**

```bash
# Ver logs recentes
tail -500 .manus-logs/devserver.log | tail -100

# Procurar por padrões
grep -i "error\|exception\|failed" .manus-logs/devserver.log | tail -20
```

**Passo 4: Reiniciar Serviço**

```bash
# Se tudo falhar, reiniciar
systemctl restart evolumix-360

# Aguardar 2 minutos
sleep 120

# Verificar status
curl -s https://evolumix360.manus.space/health
```

### Problema: Latência Alta (> 2s)

**Passo 1: Verificar Banco de Dados**

```bash
# Verificar conexões
mysql -u root -p$MYSQL_PASSWORD -e "SHOW PROCESSLIST;"

# Verificar queries lentas
mysql -u root -p$MYSQL_PASSWORD -e "SHOW SLOW LOGS;"
```

**Passo 2: Verificar Cache**

```bash
# Verificar Redis (se configurado)
redis-cli ping

# Se não responder, reiniciar
systemctl restart redis-server
```

**Passo 3: Verificar CPU/Memória**

```bash
# Ver uso de recursos
top -b -n 1 | head -20

# Se CPU > 80% ou Memória > 80%, escalar
```

**Passo 4: Verificar Pinecone**

```bash
# Testar latência
time curl -s https://api.pinecone.io/health

# Se > 1s, pode ser problema de rede
```

### Problema: Aplicação Não Inicia

**Passo 1: Verificar Logs**

```bash
# Ver logs de erro
journalctl -u evolumix-360 -n 50

# Procurar por erros
```

**Passo 2: Verificar Variáveis de Ambiente**

```bash
# Verificar .env
cat .env.local | grep -v "^#"

# Verificar se todas as variáveis estão presentes
```

**Passo 3: Verificar Dependências**

```bash
# Reinstalar dependências
pnpm install

# Limpar cache
pnpm store prune
```

**Passo 4: Rebuild**

```bash
# Fazer rebuild
pnpm build

# Se houver erro, investigar
```

---

## 📈 Escalar Infraestrutura

### Quando Escalar?

- **CPU > 80%** por mais de 1 hora
- **Memória > 80%** por mais de 1 hora
- **Latência P95 > 3s** consistentemente
- **Taxa de erro > 5%** por mais de 30 min

### Como Escalar (Railway)

```bash
# 1. Acessar Dashboard
# https://railway.app/

# 2. Ir para seu projeto
# 3. Clique em "Settings"
# 4. Aumente "Memory" ou "CPU"
# 5. Confirme
# 6. Aguarde redeploy (2-5 min)
```

### Como Escalar (Render)

```bash
# 1. Acessar Dashboard
# https://dashboard.render.com/

# 2. Ir para seu serviço
# 3. Clique em "Settings"
# 4. Mude "Instance Type"
# 5. Confirme
# 6. Aguarde redeploy (5-10 min)
```

### Como Escalar (VPS)

```bash
# 1. Adicionar mais recursos
# - Aumentar RAM
# - Aumentar CPU
# - Aumentar disco

# 2. Reiniciar aplicação
systemctl restart evolumix-360

# 3. Verificar status
curl -s https://evolumix360.manus.space/health
```

---

## 🔄 Rollback

### Rollback de Código

```bash
# 1. Identificar versão anterior
git log --oneline | head -10

# 2. Fazer rollback
git revert <commit-hash>

# 3. Push
git push origin main

# 4. Aguardar deploy automático
# GitHub Actions fará redeploy

# 5. Verificar status
curl -s https://evolumix360.manus.space/health
```

### Rollback de Feature Flag

```bash
# 1. Acessar Unleash
# https://app.unleash-hosted.com/

# 2. Encontrar feature problemática
# 3. Clique em "OFF"
# 4. Confirme

# Efeito imediato - não precisa redeploy
```

### Rollback de Banco de Dados

```bash
# 1. Restaurar backup anterior
./scripts/restore-backup.sh backup_20260601_000000.sql.gz

# 2. Verificar integridade
mysql -u root -p$MYSQL_PASSWORD evolumix_360 -e "SELECT COUNT(*) FROM users;"

# 3. Reiniciar aplicação
systemctl restart evolumix-360

# 4. Verificar status
curl -s https://evolumix360.manus.space/health
```

---

## 🆘 Recuperação de Falhas

### Falha Completa da Aplicação

**Tempo Estimado: 15-30 minutos**

```bash
# 1. Verificar status
systemctl status evolumix-360

# 2. Ver logs
journalctl -u evolumix-360 -n 100

# 3. Tentar reiniciar
systemctl restart evolumix-360

# 4. Se não funcionar, fazer rollback
git revert HEAD
git push origin main

# 5. Aguardar redeploy
# 6. Verificar status
curl -s https://evolumix360.manus.space/health
```

### Falha de Banco de Dados

**Tempo Estimado: 30-60 minutos**

```bash
# 1. Verificar conexão
mysql -u root -p$MYSQL_PASSWORD -e "SELECT 1"

# 2. Se não conectar, verificar serviço
systemctl status mysql

# 3. Reiniciar serviço
systemctl restart mysql

# 4. Se ainda não funcionar, restaurar backup
./scripts/restore-backup.sh

# 5. Verificar integridade
mysql -u root -p$MYSQL_PASSWORD evolumix_360 -e "SELECT COUNT(*) FROM users;"

# 6. Reiniciar aplicação
systemctl restart evolumix-360
```

### Falha de Memória (Out of Memory)

**Tempo Estimado: 5-10 minutos**

```bash
# 1. Verificar uso de memória
free -h

# 2. Matar processos desnecessários
killall node

# 3. Limpar cache
pnpm store prune

# 4. Reiniciar aplicação
systemctl restart evolumix-360

# 5. Se problema persistir, escalar infraestrutura
```

---

## ✅ Checklist de Saúde

### Diário

- [ ] Aplicação respondendo (HTTP 200)
- [ ] Taxa de erro < 1%
- [ ] Latência P95 < 2s
- [ ] Backup foi feito
- [ ] Nenhum alerta crítico no Sentry
- [ ] Usuários ativos > 0

### Semanal

- [ ] Revisar logs de erro
- [ ] Verificar performance trends
- [ ] Testar recuperação de backup
- [ ] Revisar feature flags
- [ ] Verificar uso de recursos

### Mensal

- [ ] Revisar relatório de uptime
- [ ] Testar disaster recovery
- [ ] Revisar e atualizar runbook
- [ ] Verificar segurança
- [ ] Revisar custos

---

## 📞 Contatos de Emergência

| Serviço | Contato | Horário |
|---------|---------|---------|
| **Suporte Railway** | support@railway.app | 24/7 |
| **Suporte Render** | support@render.com | 24/7 |
| **Suporte AWS** | aws-support@amazon.com | 24/7 |
| **Suporte Sentry** | support@sentry.io | 24/7 |

---

**Última atualização:** 2026-06-01  
**Versão:** 3.0.0
