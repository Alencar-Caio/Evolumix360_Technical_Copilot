#!/bin/bash

# Check Backups Script
# Verifica a saúde dos backups

set -e

# Configurações
BACKUP_DIR="${BACKUP_DIR:-.backups/mysql}"
ALERT_EMAIL="${ALERT_EMAIL:-admin@evolumix.com}"
MAX_HOURS_WITHOUT_BACKUP=24
LOG_FILE="${BACKUP_DIR}/check.log"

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
    # Enviar alerta por email (opcional)
    # echo "$1" | mail -s "Alerta de Backup" "$ALERT_EMAIL"
    return 1
}

# Função de sucesso
success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a "$LOG_FILE"
    return 0
}

# Função de aviso
warn() {
    echo -e "${YELLOW}[WARN]${NC} $1" | tee -a "$LOG_FILE"
}

log "Iniciando verificação de backups..."

# Verificar se diretório existe
if [ ! -d "$BACKUP_DIR" ]; then
    error "Diretório de backup não encontrado: $BACKUP_DIR"
    exit 1
fi

# Verificar se há backups
BACKUP_COUNT=$(find "$BACKUP_DIR" -name "backup_*.sql.gz" -type f 2>/dev/null | wc -l)

if [ $BACKUP_COUNT -eq 0 ]; then
    error "Nenhum backup encontrado em $BACKUP_DIR"
    exit 1
fi

log "Encontrados $BACKUP_COUNT backups"

# Verificar backup mais recente
LATEST_BACKUP=$(find "$BACKUP_DIR" -name "backup_*.sql.gz" -type f -printf '%T@ %p\n' | sort -rn | head -1 | cut -d' ' -f2-)

if [ -z "$LATEST_BACKUP" ]; then
    error "Não foi possível encontrar o backup mais recente"
    exit 1
fi

log "Backup mais recente: $(basename $LATEST_BACKUP)"

# Verificar idade do backup
LAST_BACKUP_TIME=$(stat -c %Y "$LATEST_BACKUP" 2>/dev/null || stat -f %m "$LATEST_BACKUP" 2>/dev/null)
CURRENT_TIME=$(date +%s)
SECONDS_SINCE_BACKUP=$(( $CURRENT_TIME - $LAST_BACKUP_TIME ))
HOURS_SINCE_BACKUP=$(( $SECONDS_SINCE_BACKUP / 3600 ))
MINUTES_SINCE_BACKUP=$(( ($SECONDS_SINCE_BACKUP % 3600) / 60 ))

log "Tempo desde último backup: ${HOURS_SINCE_BACKUP}h ${MINUTES_SINCE_BACKUP}m"

if [ $HOURS_SINCE_BACKUP -gt $MAX_HOURS_WITHOUT_BACKUP ]; then
    error "Backup não foi feito em $MAX_HOURS_WITHOUT_BACKUP horas"
    exit 1
fi

# Verificar tamanho do backup
BACKUP_SIZE=$(stat -c%s "$LATEST_BACKUP" 2>/dev/null || stat -f%z "$LATEST_BACKUP" 2>/dev/null)
BACKUP_SIZE_MB=$(( $BACKUP_SIZE / 1024 / 1024 ))

if [ $BACKUP_SIZE -lt 1000 ]; then
    warn "Backup muito pequeno ($BACKUP_SIZE_MB MB) - pode estar vazio"
fi

log "Tamanho do backup: ${BACKUP_SIZE_MB} MB"

# Verificar integridade do backup
log "Verificando integridade do backup..."

if gunzip -t "$LATEST_BACKUP" &> /dev/null; then
    success "Backup íntegro"
else
    error "Backup corrompido!"
    exit 1
fi

# Verificar espaço em disco
AVAILABLE_SPACE=$(df "$BACKUP_DIR" | tail -1 | awk '{print $4}')
AVAILABLE_SPACE_MB=$(( $AVAILABLE_SPACE / 1024 ))

if [ $AVAILABLE_SPACE_MB -lt 1000 ]; then
    warn "Espaço em disco baixo: ${AVAILABLE_SPACE_MB} MB disponível"
fi

log "Espaço em disco disponível: ${AVAILABLE_SPACE_MB} MB"

# Listar últimos backups
log "Últimos 5 backups:"
find "$BACKUP_DIR" -name "backup_*.sql.gz" -type f -printf '%T@ %p\n' | sort -rn | head -5 | while read timestamp file; do
    size=$(stat -c%s "$file" 2>/dev/null || stat -f%z "$file" 2>/dev/null)
    size_mb=$(( $size / 1024 / 1024 ))
    date=$(date -d @${timestamp%.*} '+%Y-%m-%d %H:%M:%S' 2>/dev/null || date -r ${timestamp%.*} '+%Y-%m-%d %H:%M:%S' 2>/dev/null)
    echo "  $date - $(basename $file) ($size_mb MB)"
done

# Verificação final
success "Verificação de backups concluída com sucesso!"
log "Status: OK"

exit 0
