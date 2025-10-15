// lib/ai/config.ts
// AI 서비스 설정 관리
// 환경변수를 통한 Gemini API 설정 로드 및 검증
// 환경별 설정 분리와 타입 안전성 보장
// 관련 파일: lib/ai/types.ts, lib/ai/gemini-client.ts, .env.example

import { GeminiConfig, SUPPORTED_MODELS } from './types';

// 환경변수에서 Gemini 설정 로드
export function getGeminiConfig(): GeminiConfig {
  const config: GeminiConfig = {
    apiKey: process.env.GEMINI_API_KEY || '',
    model: process.env.GEMINI_MODEL || 'gemini-2.0-flash-001',
    maxTokens: parseInt(process.env.GEMINI_MAX_TOKENS || '8192'),
    timeout: parseInt(process.env.GEMINI_TIMEOUT_MS || '10000'),
    debug: process.env.GEMINI_DEBUG === 'true',
    rateLimitPerMinute: parseInt(process.env.GEMINI_RATE_LIMIT || '60')
  };

  // 필수 설정 검증
  validateGeminiConfig(config);

  return config;
}

// Gemini 설정 검증
export function validateGeminiConfig(config: GeminiConfig): void {
  if (!config.apiKey) {
    throw new Error('GEMINI_API_KEY is required');
  }

  if (config.apiKey.length < 20) {
    throw new Error('GEMINI_API_KEY appears to be invalid (too short)');
  }

  if (!isValidModel(config.model)) {
    throw new Error(`Unsupported model: ${config.model}. Supported models: ${SUPPORTED_MODELS.map(m => m.name).join(', ')}`);
  }

  if (config.maxTokens < 1 || config.maxTokens > 32768) {
    throw new Error('GEMINI_MAX_TOKENS must be between 1 and 32768');
  }

  if (config.timeout < 1000 || config.timeout > 60000) {
    throw new Error('GEMINI_TIMEOUT_MS must be between 1000 and 60000');
  }

  if (config.rateLimitPerMinute < 1 || config.rateLimitPerMinute > 1000) {
    throw new Error('GEMINI_RATE_LIMIT must be between 1 and 1000');
  }
}

// 모델 유효성 검사
function isValidModel(model: string): boolean {
  return SUPPORTED_MODELS.some(m => m.name === model);
}

// 환경별 설정 가져오기
export function getEnvironmentConfig() {
  const env = process.env.NODE_ENV || 'development';
  
  const baseConfig = {
    debug: env === 'development',
    timeout: env === 'production' ? 15000 : 10000,
    rateLimitPerMinute: env === 'production' ? 30 : 60
  };

  return baseConfig;
}

// Vertex AI 설정 (선택사항)
export interface VertexAIConfig {
  project: string;
  location: string;
  apiVersion: string;
}

export function getVertexAIConfig(): VertexAIConfig | null {
  const project = process.env.VERTEX_AI_PROJECT;
  const location = process.env.VERTEX_AI_LOCATION;
  const apiVersion = process.env.VERTEX_AI_API_VERSION || 'v1';

  if (!project || !location) {
    return null;
  }

  return {
    project,
    location,
    apiVersion
  };
}

// 설정 검증 및 초기화
export function initializeAIConfig(): { gemini: GeminiConfig; vertex?: VertexAIConfig } {
  try {
    const geminiConfig = getGeminiConfig();
    const vertexConfig = getVertexAIConfig();

    if (process.env.NODE_ENV === 'development') {
      console.log('[AI Config] Gemini API configured:', {
        model: geminiConfig.model,
        maxTokens: geminiConfig.maxTokens,
        timeout: geminiConfig.timeout,
        debug: geminiConfig.debug
      });

      if (vertexConfig) {
        console.log('[AI Config] Vertex AI configured:', vertexConfig);
      }
    }

    return {
      gemini: geminiConfig,
      vertex: vertexConfig || undefined
    };
  } catch (error) {
    console.error('[AI Config] Configuration error:', error);
    throw error;
  }
}

// 설정 캐시 (성능 최적화)
let configCache: { gemini: GeminiConfig; vertex?: VertexAIConfig } | null = null;

export function getCachedConfig(): { gemini: GeminiConfig; vertex?: VertexAIConfig } {
  if (!configCache) {
    configCache = initializeAIConfig();
  }
  return configCache;
}

// 설정 캐시 초기화 (테스트용)
export function clearConfigCache(): void {
  configCache = null;
}

// 모델별 최적 설정
export function getOptimalConfigForModel(model: string): Partial<GeminiConfig> {
  const modelInfo = SUPPORTED_MODELS.find(m => m.name === model);
  
  if (!modelInfo) {
    return {};
  }

  return {
    maxTokens: Math.min(modelInfo.maxTokens, 8192), // 안전한 기본값
    timeout: modelInfo.name.includes('flash') ? 10000 : 15000, // Flash는 더 빠름
    rateLimitPerMinute: modelInfo.name.includes('pro') ? 20 : 60 // Pro는 더 제한적
  };
}

