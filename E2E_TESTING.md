# E2E Testing - Playwright

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Instalação](#instalação)
3. [Configuração](#configuração)
4. [Executar Testes](#executar-testes)
5. [Escrever Testes](#escrever-testes)
6. [CI/CD Integration](#cicd-integration)

---

## 🎯 Visão Geral

**E2E Testing** valida fluxos críticos:

✅ **Testes Implementados**
- Login com OAuth
- Chat com IA
- Criar Diagnóstico
- Fluxo de Aprovação
- Dashboard de Métricas
- Responsividade Mobile
- Performance
- Logout
- Tratamento de Erros
- Acessibilidade

✅ **Benefícios**
- Validar antes de produção
- Detectar regressões
- Documentar fluxos
- Confiança em deploy

---

## 📦 Instalação

```bash
# Instalar Playwright
pnpm add -D @playwright/test

# Instalar browsers
npx playwright install
```

---

## ⚙️ Configuração

### Arquivo de Configuração

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: process.env.E2E_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

### Variáveis de Ambiente

```bash
# .env.test
E2E_URL=http://localhost:3000
TEST_EMAIL=test@evolumix.com
TEST_PASSWORD=test-password-123
```

---

## 🧪 Executar Testes

### Modo Interativo

```bash
# Abrir Playwright Inspector
npx playwright test --debug

# Ou usar UI
npx playwright test --ui
```

### Modo Headless

```bash
# Rodar todos os testes
pnpm test:e2e

# Rodar teste específico
pnpm test:e2e critical-flows

# Rodar com verbose
pnpm test:e2e --verbose
```

### Modo Headed

```bash
# Ver navegador durante testes
npx playwright test --headed
```

---

## ✍️ Escrever Testes

### Estrutura Básica

```typescript
import { test, expect } from '@playwright/test';

test('Descrição do teste', async ({ page }) => {
  // 1. Navegar
  await page.goto('/');
  
  // 2. Interagir
  await page.click('button');
  
  // 3. Verificar
  await expect(page).toHaveTitle('Título');
});
```

### Seletores

```typescript
// Por texto
page.locator('button:has-text("Enviar")');

// Por role (acessibilidade)
page.locator('role=button[name="Enviar"]');

// Por atributo
page.locator('input[name="email"]');

// Por CSS
page.locator('.submit-button');

// Por XPath
page.locator('//button[contains(text(), "Enviar")]');
```

### Esperas

```typescript
// Esperar elemento visível
await expect(element).toBeVisible();

// Esperar URL
await page.waitForURL('/dashboard');

// Esperar função
await page.waitForFunction(() => document.querySelectorAll('li').length > 5);

// Timeout customizado
await expect(element).toBeVisible({ timeout: 10000 });
```

### Assertions

```typescript
// Verificar visibilidade
await expect(element).toBeVisible();
await expect(element).toBeHidden();

// Verificar conteúdo
await expect(element).toContainText('Texto');
await expect(element).toHaveText('Texto exato');

// Verificar atributos
await expect(element).toHaveAttribute('href', '/page');

// Verificar URL
await expect(page).toHaveURL('/dashboard');

// Verificar título
await expect(page).toHaveTitle('Título');
```

---

## 🔄 CI/CD Integration

### GitHub Actions

```yaml
# .github/workflows/e2e.yml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      
      - run: pnpm install
      
      - run: pnpm build
      
      - run: pnpm test:e2e
      
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
```

---

## 📊 Relatórios

### Gerar Relatório

```bash
# Relatório HTML
npx playwright show-report

# Ou abrir arquivo
open playwright-report/index.html
```

### Conteúdo do Relatório

- Testes passados/falhados
- Screenshots
- Vídeos (se habilitado)
- Traces
- Tempo de execução

---

## 🆘 Troubleshooting

### Problema: "Timeout esperando elemento"

**Solução:**
```typescript
// Aumentar timeout
await expect(element).toBeVisible({ timeout: 30000 });

// Ou usar waitFor
await page.waitForSelector('button', { timeout: 30000 });
```

### Problema: "Elemento não encontrado"

**Solução:**
```typescript
// Verificar seletor
await page.locator('button:has-text("Enviar")').screenshot();

// Ou usar inspect
await page.pause(); // Pausa para inspecionar
```

### Problema: "Testes falhando no CI mas passando localmente"

**Solução:**
- Aumentar timeouts
- Usar `waitForLoadState('networkidle')`
- Verificar variáveis de ambiente
- Testar com headless=true

---

## 📞 Recursos

- [Playwright Docs](https://playwright.dev/)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [Debugging](https://playwright.dev/docs/debug)
- [CI/CD](https://playwright.dev/docs/ci)

---

**Última atualização:** 2026-06-01  
**Versão:** 3.0.0
