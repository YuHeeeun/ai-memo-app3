// lib/ai/utils.ts
// AI 관련 유틸리티 함수들
// 토큰 계산, 사용량 추적, 로깅 등의 공통 기능 제공
// AI 서비스의 성능 모니터링과 비용 관리 지원
// 관련 파일: lib/ai/types.ts, lib/ai/gemini-client.ts, lib/ai/config.ts

import { APIUsageLog, TokenUsage, GeminiConfig } from './types';

// 토큰 수 추정 (대략적인 계산)
export function estimateTokens(text: string): number {
  // 대략적인 토큰 수 계산 (1 토큰 ≈ 4 문자)
  // 실제로는 더 복잡하지만 빠른 추정을 위해 사용
  return Math.ceil(text.length / 4);
}

// 토큰 제한 검증
export function validateTokenLimit(
  inputTokens: number,
  maxTokens: number = 8192
): boolean {
  // 응답용 토큰도 고려하여 여유분 확보
  const reservedTokens = 2000;
  return inputTokens <= maxTokens - reservedTokens;
}

// 토큰 사용량 계산
export function calculateTokenUsage(
  inputText: string,
  outputText: string
): TokenUsage {
  const inputTokens = estimateTokens(inputText);
  const outputTokens = estimateTokens(outputText);
  const totalTokens = inputTokens + outputTokens;
  
  // 대략적인 비용 계산 (Gemini 2.0 Flash 기준)
  const estimatedCost = (inputTokens * 0.000075 + outputTokens * 0.0003) / 1000; // USD

  return {
    inputTokens,
    outputTokens,
    totalTokens,
    estimatedCost
  };
}

// API 사용량 로깅
export function logAPIUsage(log: APIUsageLog): void {
  const logData = {
    ...log,
    timestamp: log.timestamp.toISOString()
  };

  if (process.env.NODE_ENV === 'development') {
    console.log('[Gemini API Usage]', logData);
  } else {
    // 프로덕션에서는 실제 로깅 시스템으로 전송
    // TODO: 로깅 시스템 연동 (예: CloudWatch, DataDog 등)
    console.log('[Gemini API Usage]', logData);
  }
}

// 성능 메트릭 계산
export function calculatePerformanceMetrics(logs: APIUsageLog[]) {
  if (logs.length === 0) return null;

  const successfulLogs = logs.filter(log => log.success);
  const failedLogs = logs.filter(log => !log.success);

  const totalRequests = logs.length;
  const successRate = (successfulLogs.length / totalRequests) * 100;
  const averageLatency = successfulLogs.reduce((sum, log) => sum + log.latencyMs, 0) / successfulLogs.length;
  const totalTokens = logs.reduce((sum, log) => sum + log.inputTokens + log.outputTokens, 0);
  const averageTokensPerRequest = totalTokens / totalRequests;

  return {
    totalRequests,
    successRate: Math.round(successRate * 100) / 100,
    averageLatency: Math.round(averageLatency),
    totalTokens,
    averageTokensPerRequest: Math.round(averageTokensPerRequest),
    errorCount: failedLogs.length,
    errorRate: Math.round((failedLogs.length / totalRequests) * 100 * 100) / 100
  };
}

// 텍스트 청크 분할 (긴 텍스트를 여러 부분으로 나누기)
export function splitTextIntoChunks(
  text: string,
  maxChunkSize: number = 4000
): string[] {
  const chunks: string[] = [];
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  
  let currentChunk = '';
  
  for (const sentence of sentences) {
    const trimmedSentence = sentence.trim();
    if (!trimmedSentence) continue;
    
    const potentialChunk = currentChunk + (currentChunk ? '. ' : '') + trimmedSentence;
    
    if (estimateTokens(potentialChunk) <= maxChunkSize) {
      currentChunk = potentialChunk;
    } else {
      if (currentChunk) {
        chunks.push(currentChunk + '.');
        currentChunk = trimmedSentence;
      } else {
        // 문장이 너무 긴 경우 강제로 분할
        chunks.push(trimmedSentence);
      }
    }
  }
  
  if (currentChunk) {
    chunks.push(currentChunk + '.');
  }
  
  return chunks;
}

// 프롬프트 템플릿 생성
export function createPromptTemplate(
  template: string,
  variables: Record<string, string | number>
): string {
  let result = template;
  
  for (const [key, value] of Object.entries(variables)) {
    const placeholder = `{{${key}}}`;
    result = result.replace(new RegExp(placeholder, 'g'), String(value));
  }
  
  return result;
}

// 공통 프롬프트 템플릿들
export const PROMPT_TEMPLATES = {
  SUMMARIZE: '다음 텍스트를 {{style}} 스타일로 요약해주세요:\n\n{{text}}',
  GENERATE_TAGS: '다음 텍스트에서 관련된 태그를 {{maxTags}}개 생성해주세요. 태그는 쉼표로 구분해주세요:\n\n{{text}}',
  TRANSLATE: '다음 텍스트를 {{targetLanguage}}로 번역해주세요:\n\n{{text}}',
  IMPROVE: '다음 텍스트의 문법과 표현을 개선해주세요:\n\n{{text}}',
  EXTRACT_KEYWORDS: '다음 텍스트에서 핵심 키워드를 {{maxKeywords}}개 추출해주세요:\n\n{{text}}'
};

// 텍스트 전처리 (AI 입력 전 정리)
export function preprocessText(text: string): string {
  return text
    .trim()
    .replace(/\s+/g, ' ') // 여러 공백을 하나로
    .replace(/\n\s*\n/g, '\n\n') // 빈 줄 정리
    .replace(/[^\w\s가-힣.,!?;:()\-'"]/g, '') // 특수문자 제거 (일부 제외)
    .trim();
}

// 텍스트 후처리 (AI 출력 후 정리)
export function postprocessText(text: string): string {
  return text
    .trim()
    .replace(/\n\s*\n/g, '\n\n') // 빈 줄 정리
    .replace(/\s+([.,!?;:])/g, '$1') // 구두점 앞 공백 제거
    .trim();
}

// 요약 스타일별 설정
export const SUMMARY_STYLES = {
  brief: {
    maxLength: 100,
    temperature: 0.3,
    prompt: '간단하고 핵심적인 요약을 2-3문장으로 작성해주세요.'
  },
  detailed: {
    maxLength: 500,
    temperature: 0.5,
    prompt: '상세하고 포괄적인 요약을 작성해주세요.'
  },
  bullet: {
    maxLength: 300,
    temperature: 0.4,
    prompt: '불릿 포인트 형태로 주요 내용을 정리해주세요.'
  }
};

// 태그 생성 설정
export const TAG_CATEGORIES = {
  general: ['일반', '개인', '업무', '학습', '취미'],
  topic: ['기술', '경제', '정치', '사회', '문화', '스포츠', '여행'],
  emotion: ['긍정', '부정', '중립', '기쁨', '슬픔', '화남', '걱정'],
  priority: ['높음', '중간', '낮음', '긴급', '일반']
};

// 비용 추적
export class CostTracker {
  private totalCost = 0;
  private usageLogs: APIUsageLog[] = [];

  addUsage(log: APIUsageLog): void {
    this.usageLogs.push(log);
    
    if (log.success) {
      const usage = calculateTokenUsage('', log.outputTokens.toString());
      this.totalCost += usage.estimatedCost;
    }
  }

  getTotalCost(): number {
    return this.totalCost;
  }

  getUsageStats() {
    return calculatePerformanceMetrics(this.usageLogs);
  }

  reset(): void {
    this.totalCost = 0;
    this.usageLogs = [];
  }
}

// 전역 비용 추적기 인스턴스
export const globalCostTracker = new CostTracker();

// 요청 빈도 제한 (Rate Limiting)
export class RateLimiter {
  private requests: number[] = [];
  private maxRequests: number;
  private windowMs: number;

  constructor(maxRequests: number = 60, windowMs: number = 60000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  canMakeRequest(): boolean {
    const now = Date.now();
    const windowStart = now - this.windowMs;
    
    // 오래된 요청 제거
    this.requests = this.requests.filter(time => time > windowStart);
    
    return this.requests.length < this.maxRequests;
  }

  recordRequest(): void {
    this.requests.push(Date.now());
  }

  getWaitTime(): number {
    if (this.canMakeRequest()) return 0;
    
    const oldestRequest = Math.min(...this.requests);
    return Math.max(0, oldestRequest + this.windowMs - Date.now());
  }
}

// 전역 Rate Limiter 인스턴스
export const globalRateLimiter = new RateLimiter();

