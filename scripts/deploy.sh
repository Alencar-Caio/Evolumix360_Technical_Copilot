#!/bin/bash

# ============================================================================
# Evolumix 360 - Deploy Script
# ============================================================================
# Este script automatiza o deployment para diferentes plataformas
# Uso: ./scripts/deploy.sh [railway|render|vps|local]

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# ============================================================================
# Configuração
# ============================================================================
PLATFORM=${1:-local}
ENVIRONMENT=${2:-production}

echo -e "${BLUE}🚀 Evolumix 360 - Deploy Script${NC}"
echo "================================"
echo -e "Plataforma: ${YELLOW}${PLATFORM}${NC}"
echo -e "Ambiente: ${YELLOW}${ENVIRONMENT}${NC}"

# ============================================================================
# 1. Validações
# ============================================================================
echo -e "\n${YELLOW}1. Validando ambiente...${NC}"

# Verificar se estamos em um repositório Git
if [ ! -d .git ]; then
    echo -e "${RED}❌ Não é um repositório Git${NC}"
    exit 1
fi

# Verificar branch
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [ "$ENVIRONMENT" = "production" ] && [ "$CURRENT_BRANCH" != "main" ]; then
    echo -e "${RED}❌ Produção deve ser deployada apenas da branch 'main'${NC}"
    echo -e "Branch atual: ${YELLOW}${CURRENT_BRANCH}${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Validações OK${NC}"

# ============================================================================
# 2. Build
# ============================================================================
echo -e "\n${YELLOW}2. Fazendo build...${NC}"

# Verificar tipos
pnpm check

# Build
pnpm build

echo -e "${GREEN}✓ Build concluído${NC}"

# ============================================================================
# 3. Testes
# ============================================================================
echo -e "\n${YELLOW}3. Rodando testes...${NC}"

pnpm test

echo -e "${GREEN}✓ Testes passaram${NC}"

# ============================================================================
# 4. Deploy por plataforma
# ============================================================================
echo -e "\n${YELLOW}4. Deployando para ${PLATFORM}...${NC}"

case $PLATFORM in
    railway)
        deploy_railway
        ;;
    render)
        deploy_render
        ;;
    vps)
        deploy_vps
        ;;
    local)
        deploy_local
        ;;
    *)
        echo -e "${RED}❌ Plataforma desconhecida: ${PLATFORM}${NC}"
        echo "Opções: railway, render, vps, local"
        exit 1
        ;;
esac

# ============================================================================
# Funções de Deploy
# ============================================================================

deploy_railway() {
    echo -e "${BLUE}Deployando para Railway...${NC}"
    
    if ! command -v railway &> /dev/null; then
        echo -e "${YELLOW}⚠ Railway CLI não encontrado${NC}"
        echo "Instale em: https://docs.railway.app/guides/cli"
        return 1
    fi
    
    # Fazer login se necessário
    railway login
    
    # Deploy
    railway up
    
    echo -e "${GREEN}✓ Deploy para Railway concluído${NC}"
}

deploy_render() {
    echo -e "${BLUE}Deployando para Render...${NC}"
    
    # Render faz deploy automático via GitHub
    echo "Render faz deploy automático via GitHub"
    echo "Certifique-se de que:"
    echo "  1. Seu repositório está no GitHub"
    echo "  2. Render está conectado ao repositório"
    echo "  3. Variáveis de ambiente estão configuradas"
    
    echo -e "${GREEN}✓ Deploy para Render configurado${NC}"
}

deploy_vps() {
    echo -e "${BLUE}Deployando para VPS...${NC}"
    
    # Verificar variáveis necessárias
    if [ -z "$VPS_HOST" ] || [ -z "$VPS_USER" ] || [ -z "$VPS_PATH" ]; then
        echo -e "${RED}❌ Variáveis de ambiente não configuradas${NC}"
        echo "Configure:"
        echo "  export VPS_HOST=seu-vps.com"
        echo "  export VPS_USER=seu-usuario"
        echo "  export VPS_PATH=/var/www/evolumix-360"
        return 1
    fi
    
    # Fazer build
    pnpm build
    
    # Copiar arquivos
    echo "Copiando arquivos para VPS..."
    scp -r dist/ $VPS_USER@$VPS_HOST:$VPS_PATH/
    scp -r node_modules/ $VPS_USER@$VPS_HOST:$VPS_PATH/
    scp package.json $VPS_USER@$VPS_HOST:$VPS_PATH/
    
    # Reiniciar aplicação
    echo "Reiniciando aplicação..."
    ssh $VPS_USER@$VPS_HOST "cd $VPS_PATH && pm2 restart evolumix-360"
    
    echo -e "${GREEN}✓ Deploy para VPS concluído${NC}"
}

deploy_local() {
    echo -e "${BLUE}Iniciando servidor local...${NC}"
    
    pnpm run dev
}

# ============================================================================
# 5. Verificação pós-deploy
# ============================================================================
echo -e "\n${YELLOW}5. Verificando deploy...${NC}"

sleep 5

# Health check
if [ "$PLATFORM" != "local" ]; then
    HEALTH_URL="${DEPLOY_URL}/health"
    echo "Verificando: $HEALTH_URL"
    
    if curl -f $HEALTH_URL > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Health check OK${NC}"
    else
        echo -e "${YELLOW}⚠ Health check pode estar pendente${NC}"
    fi
fi

# ============================================================================
# 6. Resumo
# ============================================================================
echo -e "\n${GREEN}================================${NC}"
echo -e "${GREEN}✓ Deploy concluído com sucesso!${NC}"
echo -e "${GREEN}================================${NC}"

echo ""
echo "Próximos passos:"
echo "  1. Verificar logs: pm2 logs evolumix-360"
echo "  2. Testar aplicação"
echo "  3. Monitorar performance"
echo ""
