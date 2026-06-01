#!/bin/bash

# ============================================================================
# Evolumix 360 - Setup Script
# ============================================================================
# Este script configura o ambiente de desenvolvimento local
# Uso: ./scripts/setup.sh

set -e

echo "🚀 Evolumix 360 - Setup Inicial"
echo "================================"

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ============================================================================
# 1. Verificar pré-requisitos
# ============================================================================
echo -e "\n${YELLOW}1. Verificando pré-requisitos...${NC}"

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js não encontrado${NC}"
    echo "Instale Node.js 22+ em: https://nodejs.org"
    exit 1
fi
NODE_VERSION=$(node -v)
echo -e "${GREEN}✓ Node.js ${NODE_VERSION}${NC}"

# Verificar pnpm
if ! command -v pnpm &> /dev/null; then
    echo -e "${YELLOW}⚠ pnpm não encontrado, instalando...${NC}"
    npm install -g pnpm
fi
PNPM_VERSION=$(pnpm -v)
echo -e "${GREEN}✓ pnpm ${PNPM_VERSION}${NC}"

# Verificar Git
if ! command -v git &> /dev/null; then
    echo -e "${RED}❌ Git não encontrado${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Git instalado${NC}"

# ============================================================================
# 2. Instalar dependências
# ============================================================================
echo -e "\n${YELLOW}2. Instalando dependências...${NC}"
pnpm install
echo -e "${GREEN}✓ Dependências instaladas${NC}"

# ============================================================================
# 3. Configurar variáveis de ambiente
# ============================================================================
echo -e "\n${YELLOW}3. Configurando variáveis de ambiente...${NC}"

if [ ! -f .env.local ]; then
    echo -e "${YELLOW}Criando .env.local...${NC}"
    
    # Gerar JWT_SECRET seguro
    JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
    
    cat > .env.local << EOF
# Database
DATABASE_URL=mysql://root:password@localhost:3306/evolumix_dev

# Authentication
JWT_SECRET=${JWT_SECRET}
VITE_APP_ID=seu-app-id-aqui
OAUTH_SERVER_URL=https://seu-oauth-provider.com
VITE_OAUTH_PORTAL_URL=https://seu-oauth-portal.com

# LLM (GROQ)
GROQ_API_KEY=seu-groq-api-key-aqui

# RAG (Pinecone)
PINECONE_API_KEY=seu-pinecone-key-aqui
PINECONE_INDEX_NAME=evolumix-documents
PINECONE_HOST=https://seu-host-pinecone.svc.pinecone.io

# Storage (S3)
AWS_ACCESS_KEY_ID=seu-aws-key-aqui
AWS_SECRET_ACCESS_KEY=seu-aws-secret-aqui
AWS_REGION=us-east-1
AWS_S3_BUCKET=seu-bucket-aqui

# Frontend
VITE_APP_TITLE=Evolumix 360 Technical Copilot
VITE_FRONTEND_FORGE_API_KEY=sua-chave-frontend
VITE_FRONTEND_FORGE_API_URL=https://api.seu-provider.com

# Owner
OWNER_NAME=Seu Nome
OWNER_OPEN_ID=seu-open-id
EOF
    
    echo -e "${GREEN}✓ .env.local criado${NC}"
    echo -e "${YELLOW}⚠ Edite .env.local com suas credenciais reais${NC}"
else
    echo -e "${GREEN}✓ .env.local já existe${NC}"
fi

# ============================================================================
# 4. Setup do Banco de Dados
# ============================================================================
echo -e "\n${YELLOW}4. Configurando banco de dados...${NC}"

# Verificar se MySQL está rodando
if ! command -v mysql &> /dev/null; then
    echo -e "${YELLOW}⚠ MySQL não encontrado${NC}"
    echo "Opções:"
    echo "  1. Instale MySQL localmente: https://www.mysql.com/downloads/"
    echo "  2. Use Docker: docker run -d -p 3306:3306 -e MYSQL_ROOT_PASSWORD=password -e MYSQL_DATABASE=evolumix_dev mysql:8.0"
    echo ""
    read -p "Continuar sem banco de dados? (s/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Ss]$ ]]; then
        exit 1
    fi
else
    echo -e "${GREEN}✓ MySQL encontrado${NC}"
    
    # Gerar migrations
    echo "Gerando migrations..."
    pnpm drizzle-kit generate
    
    # Aplicar migrations
    echo "Aplicando migrations..."
    pnpm drizzle-kit migrate || echo -e "${YELLOW}⚠ Migração pode ter falhado - verifique conexão do banco${NC}"
    
    echo -e "${GREEN}✓ Banco de dados configurado${NC}"
fi

# ============================================================================
# 5. Verificar build
# ============================================================================
echo -e "\n${YELLOW}5. Verificando build...${NC}"
pnpm check
echo -e "${GREEN}✓ TypeScript validado${NC}"

# ============================================================================
# 6. Rodar testes
# ============================================================================
echo -e "\n${YELLOW}6. Rodando testes...${NC}"
pnpm test || echo -e "${YELLOW}⚠ Alguns testes falharam${NC}"

# ============================================================================
# 7. Resumo final
# ============================================================================
echo -e "\n${GREEN}================================${NC}"
echo -e "${GREEN}✓ Setup concluído com sucesso!${NC}"
echo -e "${GREEN}================================${NC}"

echo ""
echo "Próximos passos:"
echo "  1. Edite .env.local com suas credenciais reais"
echo "  2. Inicie o servidor: pnpm run dev"
echo "  3. Acesse: http://localhost:3000"
echo ""
echo "Documentação:"
echo "  - README.md - Visão geral do projeto"
echo "  - DEPLOYMENT_GUIDE.md - Guia de deployment"
echo "  - CONTRIBUTING.md - Guia de contribuição"
echo ""
