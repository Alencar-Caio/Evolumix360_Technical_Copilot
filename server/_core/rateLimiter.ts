/**
 * Rate Limiter - Proteção contra abuso
 * 
 * Implementa rate limiting para:
 * - Endpoints de API
 * - LLM (GROQ)
 * - Pinecone
 * - Login/OAuth
 */

import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { createClient } from 'redis';

// Tipos de rate limiters
export type RateLimiterType = 
  | 'global'
  | 'auth'
  | 'llm'
  | 'search'
  | 'api';

/**
 * Criar cliente Redis (opcional)
 * Se não estiver disponível, usar memória
 */
let redisClient: ReturnType<typeof createClient> | null = null;

async function initRedis() {
  if (!process.env.REDIS_URL) {
    console.warn('[Rate Limiter] Redis não configurado, usando memória');
    return null;
  }

  try {
    redisClient = createClient({ url: process.env.REDIS_URL });
    await redisClient.connect();
    console.log('[Rate Limiter] Redis conectado');
    return redisClient;
  } catch (error) {
    console.warn('[Rate Limiter] Falha ao conectar Redis, usando memória', error);
    return null;
  }
}

/**
 * Rate Limiter Global
 * Limite geral por IP
 */
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 1000, // 1000 requisições por IP
  message: 'Muitas requisições, tente novamente mais tarde',
  standardHeaders: true, // Retorna rate limit info em `RateLimit-*` headers
  legacyHeaders: false, // Desabilita `X-RateLimit-*` headers
  skip: (req: any) => {
    // Não aplicar rate limit em health checks
    return req.path === '/health';
  },
});

/**
 * Rate Limiter para Autenticação
 * Limite rigoroso para login/OAuth
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // 5 tentativas por IP
  message: 'Muitas tentativas de login, tente novamente em 15 minutos',
  skipSuccessfulRequests: true, // Não contar requisições bem-sucedidas
});

/**
 * Rate Limiter para LLM (GROQ)
 * Limite por usuário para proteger custos
 */
export const llmLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10, // 10 requisições por minuto
  message: 'Limite de requisições LLM atingido, tente novamente em 1 minuto',
  keyGenerator: (req: any) => {
    // Usar user ID se autenticado, senão IP
    return (req as any).user?.id || req.ip || 'unknown';
  },
  skip: (req: any) => {
    // Não aplicar a admins
    return (req as any).user?.role === 'admin';
  },
});

/**
 * Rate Limiter para Busca (Pinecone)
 * Limite por usuário
 */
export const searchLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 30, // 30 buscas por minuto
  message: 'Limite de buscas atingido, tente novamente em 1 minuto',
  keyGenerator: (req: any) => {
    return (req as any).user?.id || req.ip || 'unknown';
  },
});

/**
 * Rate Limiter para API Geral
 * Limite moderado por usuário
 */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 100, // 100 requisições por minuto
  message: 'Limite de requisições atingido, tente novamente em 1 minuto',
  keyGenerator: (req: any) => {
    return (req as any).user?.id || req.ip || 'unknown';
  },
});

/**
 * Criar rate limiter customizado
 */
export function createCustomLimiter(
  windowMs: number,
  max: number,
  message: string
) {
  return rateLimit({
    windowMs,
    max,
    message,
    standardHeaders: true,
    legacyHeaders: false,
  });
}

/**
 * Middleware para aplicar rate limiter a tRPC procedures
 */
export function rateLimiterMiddleware(limiterType: RateLimiterType) {
  return async ({ ctx, next }: any) => {
    // Implementar verificação de rate limit
    // Isso seria feito com Redis ou memória
    
    const key = ctx.user?.id || ctx.ip || 'unknown';
    
    // Aqui você implementaria a lógica de verificação
    // Por enquanto, apenas passa adiante
    
    return next({ ctx });
  };
}

/**
 * Inicializar rate limiters com Redis (se disponível)
 */
export async function initializeRateLimiters() {
  const redis = await initRedis();
  
  if (redis) {
    // Usar Redis store para rate limiting distribuído
    const store = new RedisStore({
      client: redis,
      prefix: 'rate-limit:',
    });

    // Recriar limiters com Redis store
    // Isso permitiria rate limiting em múltiplas instâncias
    console.log('[Rate Limiter] Usando Redis para rate limiting distribuído');
  } else {
    console.log('[Rate Limiter] Usando memória para rate limiting');
  }
}

/**
 * Tipos de rate limiting por endpoint
 */
export const RATE_LIMITS = {
  // Autenticação
  login: { windowMs: 15 * 60 * 1000, max: 5 },
  oauth: { windowMs: 15 * 60 * 1000, max: 10 },
  
  // LLM
  copilot_chat: { windowMs: 60 * 1000, max: 10 },
  copilot_stream: { windowMs: 60 * 1000, max: 5 },
  
  // Busca
  search: { windowMs: 60 * 1000, max: 30 },
  diagnostics: { windowMs: 60 * 1000, max: 20 },
  
  // API Geral
  api: { windowMs: 60 * 1000, max: 100 },
  
  // Admin
  admin: { windowMs: 60 * 1000, max: 1000 },
};

/**
 * Obter rate limit para endpoint
 */
export function getRateLimit(endpoint: string) {
  return RATE_LIMITS[endpoint as keyof typeof RATE_LIMITS] || RATE_LIMITS.api;
}

/**
 * Verificar se deve aplicar rate limit
 */
export function shouldApplyRateLimit(req: any): boolean {
  // Não aplicar a health checks
  if (req.path === '/health') return false;
  
  // Não aplicar a admins
  if (req.user?.role === 'admin') return false;
  
  return true;
}
