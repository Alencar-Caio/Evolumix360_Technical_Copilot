/**
 * Feature Flags - Unleash Integration
 * 
 * Permite controlar features em produção sem redeploy
 * Suporta:
 * - Feature toggles (on/off)
 * - Rollout gradual (% de usuários)
 * - A/B testing
 * - Rollback instantâneo
 */

// Feature Flags - Unleash Integration
// Se não tiver unleash instalado, usar fallback
let initialize: any = () => {};
let getFeatureToggleDefinition: any = () => null;

try {
  const unleash = require('unleash-client');
  initialize = unleash.initialize;
  getFeatureToggleDefinition = unleash.getFeatureToggleDefinition;
} catch (e) {
  console.warn('[Feature Flags] Unleash not installed, using fallback mode');
}

// Tipos de features
export type FeatureName = 
  | 'copilot_chat'
  | 'diagnostics_advanced'
  | 'approvals_workflow'
  | 'sentry_monitoring'
  | 'new_ui_design'
  | 'beta_features';

interface FeatureContext {
  userId: string;
  email: string;
  role: 'user' | 'admin';
  environment: 'development' | 'staging' | 'production';
}

/**
 * Inicializar Unleash
 */
export function initializeFeatureFlags() {
  const unleashUrl = process.env.UNLEASH_URL || 'http://localhost:8080/api';
  const unleashApiToken = process.env.UNLEASH_API_TOKEN || 'default:development.unleash-insecure-api-token';

  initialize({
    url: unleashUrl,
    clientKey: unleashApiToken,
    appName: 'evolumix-360',
    environment: process.env.NODE_ENV || 'development',
    
    // Estratégias customizadas
    strategies: [
      {
        name: 'userWithId',
        implementation: (parameters: any, context: any) => {
          if (!parameters?.userIds) return false;
          return parameters.userIds.includes(context.userId);
        },
      },
      {
        name: 'userWithRole',
        implementation: (parameters: any, context: any) => {
          if (!parameters?.roles) return false;
          return parameters.roles.includes(context.role);
        },
      },
      {
        name: 'percentageRollout',
        implementation: (parameters: any, context: any) => {
          if (!parameters?.percentage) return false;
          const percentage = parseInt(parameters.percentage, 10);
          // Hash do userId para distribuição consistente
          const hash = context.userId
            .split('')
            .reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
          return (hash % 100) < percentage;
        },
      },
    ],
  });
}

/**
 * Verificar se feature está ativada
 */
export function isFeatureEnabled(
  featureName: FeatureName,
  context: FeatureContext
): boolean {
  try {
    const isEnabled = getFeatureToggleDefinition(featureName)?.isEnabled(
      {
        userId: context.userId,
        email: context.email,
        role: context.role,
        environment: context.environment,
      }
    ) ?? false;

    // Log para debugging
    console.log(`[Feature Flag] ${featureName}: ${isEnabled ? 'ENABLED' : 'DISABLED'} for user ${context.userId}`);

    return isEnabled;
  } catch (error) {
    console.error(`[Feature Flag] Error checking ${featureName}:`, error);
    // Fail-safe: desabilitar feature se houver erro
    return false;
  }
}

/**
 * Verificar múltiplas features
 */
export function checkFeatures(
  featureNames: FeatureName[],
  context: FeatureContext
): Record<FeatureName, boolean> {
  return featureNames.reduce((acc, name) => {
    acc[name] = isFeatureEnabled(name, context);
    return acc;
  }, {} as Record<FeatureName, boolean>);
}

/**
 * Variantes de features (para A/B testing)
 */
export function getFeatureVariant(
  featureName: FeatureName,
  context: FeatureContext
): string {
  try {
    const variant = getFeatureToggleDefinition(featureName)?.getVariant(
      {
        userId: context.userId,
        email: context.email,
        role: context.role,
        environment: context.environment,
      }
    );

    return variant?.name ?? 'control';
  } catch (error) {
    console.error(`[Feature Flag] Error getting variant for ${featureName}:`, error);
    return 'control';
  }
}

/**
 * Exemplo de uso em tRPC procedure
 */
export const featureFlagMiddleware = (context: FeatureContext) => {
  return {
    isFeatureEnabled: (name: FeatureName) => isFeatureEnabled(name, context),
    checkFeatures: (names: FeatureName[]) => checkFeatures(names, context),
    getVariant: (name: FeatureName) => getFeatureVariant(name, context),
  };
};

/**
 * Feature flags padrão (fallback)
 */
export const DEFAULT_FEATURES: Record<FeatureName, boolean> = {
  copilot_chat: true,
  diagnostics_advanced: true,
  approvals_workflow: true,
  sentry_monitoring: process.env.NODE_ENV === 'production',
  new_ui_design: false,
  beta_features: false,
};

/**
 * Obter feature flag com fallback
 */
export function getFeatureFlag(
  featureName: FeatureName,
  context?: FeatureContext
): boolean {
  if (!context) {
    return DEFAULT_FEATURES[featureName] ?? false;
  }

  try {
    return isFeatureEnabled(featureName, context);
  } catch (error) {
    console.warn(`[Feature Flag] Fallback to default for ${featureName}`);
    return DEFAULT_FEATURES[featureName] ?? false;
  }
}

/**
 * Tipos para uso em procedures
 */
export type FeatureFlagContext = ReturnType<typeof featureFlagMiddleware>;
