# Backup Strategy - Proteção de Dados

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Estratégia de Backup](#estratégia-de-backup)
3. [Backup Local](#backup-local)
4. [Backup em Cloud](#backup-em-cloud)
5. [Recuperação](#recuperação)
6. [Monitoramento](#monitoramento)

---

## 🎯 Visão Geral

**Backup Strategy** protege seus dados:

✅ **Tipos de Backup**
- **Full**: Cópia completa do banco
- **Incremental**: Apenas mudanças desde último backup
- **Diferencial**: Mudanças desde último full backup

✅ **Retenção Recomendada**
- Diário: 7 dias
- Semanal: 4 semanas
- Mensal: 12 meses

✅ **Objetivo**
- RTO (Recovery Time Objective): < 1 hora
- RPO (Recovery Point Objective): < 1 hora

---

## 📊 Estratégia de Backup

### 3-2-1 Rule

| Cópia | Local | Frequência |
|-------|-------|-----------|
| **1** | Servidor primário | Contínuo |
| **2** | Servidor backup local | Diário |
| **3** | Cloud storage | Diário |

### Exemplo de Cronograma

```
00:00 - Full backup (Cloud)
06:00 - Incremental backup (Local)
12:00 - Incremental backup (Local)
18:00 - Incremental backup (Cloud)
```

---

## 💾 Backup Local

### 1. Script de Backup MySQL

```bash
#!/bin/bash
# scripts/backup-mysql.sh

BACKUP_DIR="/backups/mysql"
RETENTION_DAYS=7
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Criar diretório
mkdir -p $BACKUP_DIR

# Fazer backup
mysqldump -u root -p$MYSQL_PASSWORD evolumix_360 > $BACKUP_DIR/backup_$TIMESTAMP.sql

# Comprimir
gzip $BACKUP_DIR/backup_$TIMESTAMP.sql

# Remover backups antigos
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +$RETENTION_DAYS -delete

echo "Backup criado: $BACKUP_DIR/backup_$TIMESTAMP.sql.gz"
```

### 2. Configurar Cron Job

```bash
# Adicionar ao crontab
crontab -e

# Adicionar linha:
0 0 * * * /home/ubuntu/cópia-de-evolumix-360-technical-copilot/scripts/backup-mysql.sh
```

### 3. Verificar Backups

```bash
# Listar backups
ls -lh /backups/mysql/

# Verificar integridade
gunzip -t /backups/mysql/backup_20260601_000000.sql.gz
```

---

## ☁️ Backup em Cloud

### Opção 1: AWS S3

```bash
#!/bin/bash
# scripts/backup-s3.sh

BACKUP_DIR="/backups/mysql"
S3_BUCKET="evolumix-360-backups"
AWS_REGION="us-east-1"
RETENTION_DAYS=30

# Fazer backup local
./scripts/backup-mysql.sh

# Upload para S3
LATEST_BACKUP=$(ls -t $BACKUP_DIR/*.sql.gz | head -1)
aws s3 cp $LATEST_BACKUP s3://$S3_BUCKET/ --region $AWS_REGION

# Limpar backups antigos no S3
aws s3 ls s3://$S3_BUCKET/ | awk '{print $4}' | while read file; do
  DAYS_OLD=$(( ($(date +%s) - $(date -d "$(aws s3api head-object --bucket $S3_BUCKET --key $file --query 'LastModified' --output text)" +%s)) / 86400 ))
  if [ $DAYS_OLD -gt $RETENTION_DAYS ]; then
    aws s3 rm s3://$S3_BUCKET/$file
  fi
done

echo "Backup enviado para S3: $LATEST_BACKUP"
```

### Opção 2: Railway Backup

```bash
# Railway faz backup automático
# Acessar: Dashboard → Database → Backups

# Restaurar:
# 1. Ir para Database
# 2. Clique em "Restore"
# 3. Selecione backup
# 4. Confirme
```

### Opção 3: Render Backup

```bash
# Render faz backup automático diário
# Acessar: Dashboard → Database → Backups

# Restaurar:
# 1. Ir para Database
# 2. Clique em "Restore"
# 3. Selecione backup
# 4. Confirme
```

---

## 🔄 Recuperação

### Recuperar de Backup Local

```bash
# 1. Parar aplicação
systemctl stop evolumix-360

# 2. Descomprimir backup
gunzip /backups/mysql/backup_20260601_000000.sql.gz

# 3. Restaurar banco
mysql -u root -p$MYSQL_PASSWORD evolumix_360 < /backups/mysql/backup_20260601_000000.sql

# 4. Iniciar aplicação
systemctl start evolumix-360

# 5. Verificar
curl http://localhost:3000/health
```

### Recuperar de Backup S3

```bash
# 1. Download do S3
aws s3 cp s3://evolumix-360-backups/backup_20260601_000000.sql.gz ./

# 2. Descomprimir
gunzip backup_20260601_000000.sql.gz

# 3. Restaurar banco
mysql -u root -p$MYSQL_PASSWORD evolumix_360 < backup_20260601_000000.sql

# 4. Verificar
mysql -u root -p$MYSQL_PASSWORD evolumix_360 -e "SELECT COUNT(*) FROM users;"
```

### Recuperar de Railway/Render

```bash
# Via Dashboard:
# 1. Ir para Database
# 2. Clique em "Restore"
# 3. Selecione backup desejado
# 4. Confirme restauração
# 5. Aguarde 5-10 minutos
# 6. Teste aplicação
```

---

## 📊 Monitoramento

### Verificar Saúde de Backups

```bash
#!/bin/bash
# scripts/check-backups.sh

BACKUP_DIR="/backups/mysql"
ALERT_EMAIL="admin@evolumix.com"

# Verificar se backup foi feito hoje
LAST_BACKUP=$(ls -t $BACKUP_DIR/*.sql.gz 2>/dev/null | head -1)
LAST_BACKUP_TIME=$(stat -c %Y "$LAST_BACKUP" 2>/dev/null || echo 0)
CURRENT_TIME=$(date +%s)
HOURS_SINCE_BACKUP=$(( ($CURRENT_TIME - $LAST_BACKUP_TIME) / 3600 ))

if [ $HOURS_SINCE_BACKUP -gt 24 ]; then
  echo "ALERTA: Backup não foi feito em 24 horas" | mail -s "Backup Falhou" $ALERT_EMAIL
  exit 1
fi

# Verificar integridade
if ! gunzip -t "$LAST_BACKUP" 2>/dev/null; then
  echo "ALERTA: Backup corrompido" | mail -s "Backup Corrompido" $ALERT_EMAIL
  exit 1
fi

echo "✓ Backup OK"
exit 0
```

### Configurar Alertas

```bash
# Adicionar ao crontab
0 1 * * * /home/ubuntu/cópia-de-evolumix-360-technical-copilot/scripts/check-backups.sh
```

---

## 🧪 Teste de Recuperação

### Plano de Teste

```
Mensal:
1. Restaurar backup em servidor de teste
2. Executar testes de integridade
3. Verificar se dados estão completos
4. Documentar tempo de recuperação
5. Atualizar procedimento se necessário
```

### Checklist

- [ ] Backup foi criado com sucesso
- [ ] Arquivo não está corrompido
- [ ] Tamanho do arquivo é razoável
- [ ] Recuperação leva menos de 1 hora
- [ ] Dados estão completos após recuperação
- [ ] Aplicação funciona após recuperação

---

## 🔐 Segurança de Backups

✅ **Faça:**
- Criptografe backups em trânsito (HTTPS/SSH)
- Criptografe backups em repouso (AES-256)
- Restrinja acesso a backups
- Teste recuperação regularmente
- Mantenha múltiplas cópias

❌ **Não faça:**
- Deixe backups em local público
- Use senha fraca para backups
- Confie em apenas uma cópia
- Esqueça de testar recuperação

---

## 📞 Recursos

- [MySQL Backup](https://dev.mysql.com/doc/refman/8.0/en/backup-and-recovery.html)
- [AWS S3 Backup](https://docs.aws.amazon.com/AmazonS3/latest/userguide/backup-restore.html)
- [Railway Backups](https://docs.railway.app/databases/backups)
- [Render Backups](https://render.com/docs/databases)

---

**Última atualização:** 2026-06-01  
**Versão:** 3.0.0
