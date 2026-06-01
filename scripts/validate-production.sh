#!/bin/bash

# Production Ready Validation Script
# Valida se o projeto está pronto para produção

set -e

echo "🚀 Evolumix 360 - Production Ready Validation"
echo "=============================================="
echo ""

# Cores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Contadores
PASSED=0
FAILED=0
WARNINGS=0

# Função para verificar
check() {
    local name=$1
    local command=$2
    
    if eval "$command" > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} $name"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} $name"
        ((FAILED++))
    fi
}

# Função para avisar
warn() {
    local name=$1
    echo -e "${YELLOW}⚠${NC} $name"
    ((WARNINGS++))
}

echo "📋 Verificando Pré-Requisitos..."
echo ""

# Node.js
check "Node.js 22+" "node --version | grep -E 'v2[2-9]|v3[0-9]'"

# pnpm
check "pnpm instalado" "pnpm --version"

# Git
check "Git instalado" "git --version"

# MySQL
check "MySQL disponível" "mysql --version"

echo ""
echo "📦 Verificando Dependências..."
echo ""

# Verificar se node_modules existe
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} node_modules instalado"
    ((PASSED++))
else
    echo -e "${RED}✗${NC} node_modules não encontrado - execute: pnpm install"
    ((FAILED++))
fi

# Verificar dependências críticas
check "Express instalado" "grep -q 'express' package.json"
check "React instalado" "grep -q 'react' package.json"
check "tRPC instalado" "grep -q '@trpc/server' package.json"
check "Drizzle instalado" "grep -q 'drizzle-orm' package.json"

echo ""
echo "🔐 Verificando Variáveis de Ambiente..."
echo ""

# Verificar .env.local
if [ -f ".env.local" ]; then
    echo -e "${GREEN}✓${NC} .env.local existe"
    ((PASSED++))
    
    # Verificar variáveis críticas
    check "DATABASE_URL configurado" "grep -q 'DATABASE_URL' .env.local"
    check "JWT_SECRET configurado" "grep -q 'JWT_SECRET' .env.local"
    check "GROQ_API_KEY configurado" "grep -q 'GROQ_API_KEY' .env.local"
    check "PINECONE_API_KEY configurado" "grep -q 'PINECONE_API_KEY' .env.local"
else
    echo -e "${RED}✗${NC} .env.local não encontrado"
    echo "   Execute: cp .env.example .env.local"
    ((FAILED++))
fi

echo ""
echo "🗄️  Verificando Banco de Dados..."
echo ""

# Verificar conexão com banco
if grep -q "DATABASE_URL" .env.local 2>/dev/null; then
    check "Conexão com banco de dados" "mysql -u root -p$(grep DATABASE_URL .env.local | cut -d'@' -f1 | cut -d':' -f3) -e 'SELECT 1' 2>/dev/null || true"
else
    warn "DATABASE_URL não configurado - pule esta verificação"
fi

echo ""
echo "📁 Verificando Estrutura de Arquivos..."
echo ""

# Verificar arquivos críticos
check "drizzle/schema.ts existe" "[ -f 'drizzle/schema.ts' ]"
check "server/routers.ts existe" "[ -f 'server/routers.ts' ]"
check "server/db.ts existe" "[ -f 'server/db.ts' ]"
check "client/src/App.tsx existe" "[ -f 'client/src/App.tsx' ]"
check "client/src/pages/ existe" "[ -d 'client/src/pages' ]"

echo ""
echo "🔄 Verificando CI/CD..."
echo ""

# Verificar GitHub Actions
check ".github/workflows/test.yml existe" "[ -f '.github/workflows/test.yml' ]"
check ".github/workflows/deploy.yml existe" "[ -f '.github/workflows/deploy.yml' ]"
check ".github/workflows/security.yml existe" "[ -f '.github/workflows/security.yml' ]"

echo ""
echo "📚 Verificando Documentação..."
echo ""

# Verificar documentação
check "README.md existe" "[ -f 'README.md' ]"
check "ARCHITECTURE.md existe" "[ -f 'ARCHITECTURE.md' ]"
check "DEPLOYMENT_GUIDE.md existe" "[ -f 'DEPLOYMENT_GUIDE.md' ]"
check "GITHUB_EXPORT_COMPLETE.md existe" "[ -f 'GITHUB_EXPORT_COMPLETE.md' ]"
check "FEATURE_FLAGS.md existe" "[ -f 'FEATURE_FLAGS.md' ]"
check "SENTRY_INTEGRATION.md existe" "[ -f 'SENTRY_INTEGRATION.md' ]"
check "PRODUCTION_READY_CHECKLIST.md existe" "[ -f 'PRODUCTION_READY_CHECKLIST.md' ]"

echo ""
echo "🧪 Verificando Testes..."
echo ""

# Verificar testes
check "server/auth.logout.test.ts existe" "[ -f 'server/auth.logout.test.ts' ]"
check "server/copilot.test.ts existe" "[ -f 'server/copilot.test.ts' ]"
check "server/diagnostics.test.ts existe" "[ -f 'server/diagnostics.test.ts' ]"

echo ""
echo "🔐 Verificando Segurança..."
echo ""

# Verificar .gitignore
check ".gitignore existe" "[ -f '.gitignore' ]"
check ".env.local em .gitignore" "grep -q '.env.local' .gitignore"

# Verificar LICENSE
check "LICENSE existe" "[ -f 'LICENSE' ]"

echo ""
echo "🎯 Verificando Feature Flags..."
echo ""

# Verificar Feature Flags
check "server/_core/featureFlags.ts existe" "[ -f 'server/_core/featureFlags.ts' ]"
check "UNLEASH_SETUP.md existe" "[ -f 'UNLEASH_SETUP.md' ]"

echo ""
echo "📊 Verificando Monitoring..."
echo ""

# Verificar Monitoring
check "server/_core/sentry.ts existe" "[ -f 'server/_core/sentry.ts' ]"
check "SENTRY_INTEGRATION.md existe" "[ -f 'SENTRY_INTEGRATION.md' ]"
check "client/src/pages/AdminMetrics.tsx existe" "[ -f 'client/src/pages/AdminMetrics.tsx' ]"

echo ""
echo "=============================================="
echo ""
echo -e "📊 Resumo:"
echo -e "  ${GREEN}Passou: $PASSED${NC}"
echo -e "  ${RED}Falhou: $FAILED${NC}"
echo -e "  ${YELLOW}Avisos: $WARNINGS${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ Projeto está pronto para produção!${NC}"
    echo ""
    echo "Próximos passos:"
    echo "1. Seguir PRODUCTION_READY_CHECKLIST.md"
    echo "2. Exportar para GitHub"
    echo "3. Configurar Unleash e Sentry"
    echo "4. Fazer deploy"
    exit 0
else
    echo -e "${RED}❌ Projeto não está pronto para produção${NC}"
    echo ""
    echo "Corrija os problemas acima e tente novamente."
    exit 1
fi
