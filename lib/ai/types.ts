// lib/ai/types.ts
// AI 관련 타입 정의
// Gemini API 요청/응답 타입과 AI 서비스 공통 인터페이스를 정의
// AI 기능의 타입 안전성을 보장하고 일관된 인터페이스 제공
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/config.ts, lib/ai/errors.ts

import { ApiError } from '@google/genai';

// Gemini API 기본 설정 타입
export interface GeminiConfig {
  apiKey: string;
  model: string;
  maxTokens: number;
  timeout: number;
  debug: boolean;
  rateLimitPerMinute: number;
}

// AI 서비스 공통 인터페이스
export interface AIService {
  healthCheck(): Promise<boolean>;
  generateText(prompt: string, options?: GenerateTextOptions): Promise<string>;
  generateSummary(text: string, options?: GenerateSummaryOptions): Promise<string>;
  generateTags(text: string, options?: GenerateTagsOptions): Promise<string[]>;
}

// 텍스트 생성 옵션
export interface GenerateTextOptions {
  maxTokens?: number;
  temperature?: number;
  topP?: number;
  topK?: number;
  stopSequences?: string[];
}

// 요약 생성 옵션
export interface GenerateSummaryOptions {
  maxLength?: number;
  style?: 'brief' | 'detailed' | 'bullet';
  language?: string;
}

// 태그 생성 옵션
export interface GenerateTagsOptions {
  maxTags?: number;
  categories?: string[];
  language?: string;
}

// API 사용량 로그
export interface APIUsageLog {
  timestamp: Date;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  success: boolean;
  error?: string;
  operation: string;
}

// 토큰 사용량 정보
export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCost: number;
}

// API 응답 래퍼
export interface APIResponse<T = string> {
  success: boolean;
  data?: T;
  error?: string;
  usage?: TokenUsage;
  latencyMs: number;
}

// Gemini API 에러 타입
export enum GeminiErrorType {
  API_KEY_INVALID = 'API_KEY_INVALID',
  QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',
  TIMEOUT = 'TIMEOUT',
  CONTENT_FILTERED = 'CONTENT_FILTERED',
  NETWORK_ERROR = 'NETWORK_ERROR',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  MODEL_NOT_FOUND = 'MODEL_NOT_FOUND',
  INVALID_REQUEST = 'INVALID_REQUEST',
  UNKNOWN = 'UNKNOWN'
}

// 커스텀 Gemini 에러 클래스
export class GeminiError extends Error {
  constructor(
    public type: GeminiErrorType,
    message: string,
    public originalError?: ApiError | Error,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'GeminiError';
  }
}

// 재시도 설정
export interface RetryConfig {
  maxRetries: number;
  backoffMs: number;
  retryableErrors: GeminiErrorType[];
}

// 기본 재시도 설정
export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3,
  backoffMs: 1000,
  retryableErrors: [
    GeminiErrorType.NETWORK_ERROR,
    GeminiErrorType.RATE_LIMIT_EXCEEDED,
    GeminiErrorType.TIMEOUT
  ]
};

// 모델 정보
export interface ModelInfo {
  name: string;
  displayName: string;
  description: string;
  maxTokens: number;
  supportedFeatures: string[];
}

// 지원되는 Gemini 모델들
export const SUPPORTED_MODELS: ModelInfo[] = [
  {
    name: 'gemini-2.0-flash-001',
    displayName: 'Gemini 2.0 Flash',
    description: '최신 Gemini 2.0 Flash 모델',
    maxTokens: 8192,
    supportedFeatures: ['text', 'image', 'audio', 'video']
  },
  {
    name: 'gemini-1.5-flash',
    displayName: 'Gemini 1.5 Flash',
    description: '빠른 응답을 위한 Gemini 1.5 Flash 모델',
    maxTokens: 8192,
    supportedFeatures: ['text', 'image', 'audio']
  },
  {
    name: 'gemini-1.5-pro',
    displayName: 'Gemini 1.5 Pro',
    description: '고품질 응답을 위한 Gemini 1.5 Pro 모델',
    maxTokens: 32768,
    supportedFeatures: ['text', 'image', 'audio', 'video']
  }
];

// 태그 카테고리 정의
export const TAG_CATEGORIES = {
  TOPIC: '주제',
  EMOTION: '감정',
  ACTION: '행동',
  LOCATION: '장소',
  TIME: '시간',
  PERSON: '인물',
  OBJECT: '객체',
  CONCEPT: '개념',
  STATUS: '상태',
  PRIORITY: '우선순위'
} as const;

// AI 처리 상태 타입
export type AIProcessStatus = 'idle' | 'loading' | 'success' | 'error';

// AI 처리 상태 인터페이스
export interface AIProcessState {
  status: AIProcessStatus;
  error?: string;
  retryCount?: number;
  lastProcessed?: Date;
  startTime?: Date;
}

