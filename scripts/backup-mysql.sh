#!/bin/bash

# MySQL Backup Script
# Faz backup automático do banco de dados

set -e

# Configurações
BACKUP_DIR="${BACKUP_DIR:-.backups/mysql}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
LOG_FILE="${BACKUP_DIR}/backup.log"

# Cores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Função de log
log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# Função de erro
error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
    exit 1
}

# Função de sucesso
success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a "$LOG_FILE"
}

# Função de aviso
warn() {
    echo -e "${YELLOW}[WARN]${NC} $1" | tee -a "$LOG_FILE"
}

# Criar diretório de backup
mkdir -p "$BACKUP_DIR"

log "Iniciando backup do MySQL..."

# Verificar se MySQL está rodando
if ! command -v mysqldump &> /dev/null; then
    error "mysqldump não encontrado. Instale MySQL client."
fi

# Obter credenciais do .env.local
if [ -f ".env.local" ]; then
    # Extrair DATABASE_URL
    DB_URL=$(grep "DATABASE_URL" .env.local | cut -d'=' -f2)
    
    # Parse URL: mysql://user:password@host:port/database
    DB_USER=$(echo $DB_URL | sed -E 's|mysql://([^:]+):.*|\1|')
    DB_PASS=$(echo $DB_URL | sed -E 's|mysql://[^:]+:([^@]+)@.*|\1|')
    DB_HOST=$(echo $DB_URL | sed -E 's|mysql://[^@]+@([^:/]+).*|\1|')
    DB_PORT=$(echo $DB_URL | sed -E 's|.*:([0-9]+)/.*|\1|' || echo "3306")
    DB_NAME=$(echo $DB_URL | sed -E 's|.*/([^?]+).*|\1|')
else
    # Usar variáveis de ambiente
    DB_USER="${MYSQL_USER:-root}"
    DB_PASS="${MYSQL_PASSWORD:-}"
    DB_HOST="${MYSQL_HOST:-localhost}"
    DB_PORT="${MYSQL_PORT:-3306}"
    DB_NAME="${MYSQL_DATABASE:-evolumix_360}"
fi

log "Conectando ao banco: $DB_HOST:$DB_PORT/$DB_NAME"

# Verificar conexão
if ! mysql -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASS" -e "SELECT 1" &> /dev/null; then
    error "Falha ao conectar ao banco de dados"
fi

# Fazer backup
BACKUP_FILE="$BACKUP_DIR/backup_$TIMESTAMP.sql"
log "Fazendo backup para: $BACKUP_FILE"

if mysqldump -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASS" \
    --single-transaction \
    --quick \
    --lock-tables=false \
    "$DB_NAME" > "$BACKUP_FILE"; then
    
    success "Backup criado com sucesso"
    
    # Obter tamanho do arquivo
    SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
    log "Tamanho do backup: $SIZE"
    
    # Comprimir backup
    log "Comprimindo backup..."
    gzip "$BACKUP_FILE"
    
    BACKUP_FILE_GZ="$BACKUP_FILE.gz"
    SIZE_GZ=$(du -h "$BACKUP_FILE_GZ" | cut -f1)
    success "Backup comprimido: $SIZE_GZ"
    
    # Remover backups antigos
    log "Removendo backups com mais de $RETENTION_DAYS dias..."
    DELETED=$(find "$BACKUP_DIR" -name "backup_*.sql.gz" -mtime +$RETENTION_DAYS -delete -print | wc -l)
    
    if [ $DELETED -gt 0 ]; then
        log "Removidos $DELETED backups antigos"
    fi
    
    # Verificar integridade
    log "Verificando integridade do backup..."
    if gunzip -t "$BACKUP_FILE_GZ" &> /dev/null; then
        success "Backup íntegro e pronto para restauração"
    else
        error "Backup corrompido!"
    fi
    
    # Listar últimos backups
    log "Últimos 5 backups:"
    ls -lh "$BACKUP_DIR"/backup_*.sql.gz | tail -5 | awk '{print $9, "(" $5 ")"}'
    
else
    error "Falha ao fazer backup do banco de dados"
fi

log "Backup concluído com sucesso!"
exit 0
