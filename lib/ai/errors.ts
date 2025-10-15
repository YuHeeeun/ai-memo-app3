// lib/ai/errors.ts
// AI 관련 에러 처리 및 정의
// Gemini API 에러를 커스텀 에러로 변환하고 재시도 로직을 제공
// 에러 처리의 일관성과 디버깅 편의성을 보장
// 관련 파일: lib/ai/types.ts, lib/ai/gemini-client.ts, lib/ai/utils.ts

import { ApiError } from '@google/genai';
import { GeminiError, GeminiErrorType, RetryConfig, DEFAULT_RETRY_CONFIG } from './types';

// Gemini API 에러를 커스텀 에러로 변환
export function convertApiError(error: unknown): GeminiError {
  if (error instanceof ApiError) {
    const errorType = mapStatusCodeToErrorType(error.status);
    return new GeminiError(
      errorType,
      error.message,
      error,
      error.status
    );
  }

  if (error instanceof Error) {
    // 네트워크 에러나 기타 에러 처리
    if (error.message.includes('timeout')) {
      return new GeminiError(
        GeminiErrorType.TIMEOUT,
        'Request timeout',
        error
      );
    }

    if (error.message.includes('network') || error.message.includes('fetch')) {
      return new GeminiError(
        GeminiErrorType.NETWORK_ERROR,
        'Network error occurred',
        error
      );
    }

    return new GeminiError(
      GeminiErrorType.UNKNOWN,
      error.message,
      error
    );
  }

  return new GeminiError(
    GeminiErrorType.UNKNOWN,
    'Unknown error occurred',
    undefined
  );
}

// HTTP 상태 코드를 Gemini 에러 타입으로 매핑
function mapStatusCodeToErrorType(statusCode: number): GeminiErrorType {
  switch (statusCode) {
    case 400:
      return GeminiErrorType.INVALID_REQUEST;
    case 401:
      return GeminiErrorType.API_KEY_INVALID;
    case 403:
      return GeminiErrorType.QUOTA_EXCEEDED;
    case 404:
      return GeminiErrorType.MODEL_NOT_FOUND;
    case 429:
      return GeminiErrorType.RATE_LIMIT_EXCEEDED;
    case 500:
    case 502:
    case 503:
    case 504:
      return GeminiErrorType.NETWORK_ERROR;
    default:
      return GeminiErrorType.UNKNOWN;
  }
}

// 재시도 가능한 에러인지 확인
export function isRetryableError(error: GeminiError, retryConfig: RetryConfig = DEFAULT_RETRY_CONFIG): boolean {
  return retryConfig.retryableErrors.includes(error.type);
}

// 재시도 로직이 포함된 함수 실행
export async function withRetry<T>(
  operation: () => Promise<T>,
  retryConfig: RetryConfig = DEFAULT_RETRY_CONFIG
): Promise<T> {
  let lastError: GeminiError;

  for (let attempt = 1; attempt <= retryConfig.maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      const geminiError = convertApiError(error);
      lastError = geminiError;

      // 재시도 불가능한 에러는 즉시 throw
      if (!isRetryableError(geminiError, retryConfig)) {
        throw geminiError;
      }

      // 마지막 시도가 아니면 대기 후 재시도
      if (attempt < retryConfig.maxRetries) {
        const delay = retryConfig.backoffMs * Math.pow(2, attempt - 1); // 지수 백오프
        console.log(`Attempt ${attempt} failed. Retrying in ${delay}ms...`);
        await sleep(delay);
      }
    }
  }

  throw lastError!;
}

// 지연 함수
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 에러 로깅
export function logError(error: GeminiError, context?: string): void {
  const logData = {
    timestamp: new Date().toISOString(),
    errorType: error.type,
    message: error.message,
    statusCode: error.statusCode,
    context: context || 'unknown',
    stack: error.stack
  };

  if (process.env.NODE_ENV === 'development') {
    console.error('[Gemini Error]', logData);
  } else {
    // 프로덕션에서는 실제 로깅 시스템으로 전송
    // TODO: 로깅 시스템 연동 (예: Sentry, CloudWatch 등)
    console.error('[Gemini Error]', logData);
  }
}

// 에러 메시지 정규화
export function normalizeErrorMessage(error: GeminiError): string {
  switch (error.type) {
    case GeminiErrorType.API_KEY_INVALID:
      return 'API 키가 유효하지 않습니다. 환경변수를 확인해주세요.';
    case GeminiErrorType.QUOTA_EXCEEDED:
      return 'API 사용량 한도를 초과했습니다. 잠시 후 다시 시도해주세요.';
    case GeminiErrorType.RATE_LIMIT_EXCEEDED:
      return '요청 빈도가 너무 높습니다. 잠시 후 다시 시도해주세요.';
    case GeminiErrorType.TIMEOUT:
      return '요청 시간이 초과되었습니다. 다시 시도해주세요.';
    case GeminiErrorType.CONTENT_FILTERED:
      return '콘텐츠가 정책에 의해 필터링되었습니다. 다른 내용으로 시도해주세요.';
    case GeminiErrorType.MODEL_NOT_FOUND:
      return '요청한 모델을 찾을 수 없습니다. 모델 이름을 확인해주세요.';
    case GeminiErrorType.INVALID_REQUEST:
      return '잘못된 요청입니다. 요청 파라미터를 확인해주세요.';
    case GeminiErrorType.NETWORK_ERROR:
      return '네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.';
    default:
      return '알 수 없는 오류가 발생했습니다. 다시 시도해주세요.';
  }
}

// 에러 복구 전략
export function getRecoveryStrategy(error: GeminiError): string {
  switch (error.type) {
    case GeminiErrorType.API_KEY_INVALID:
      return 'GEMINI_API_KEY 환경변수를 확인하고 유효한 API 키를 설정하세요.';
    case GeminiErrorType.QUOTA_EXCEEDED:
      return 'Google Cloud Console에서 할당량을 확인하고 필요시 증가시키세요.';
    case GeminiErrorType.RATE_LIMIT_EXCEEDED:
      return '요청 간격을 늘리고 rate limiting을 구현하세요.';
    case GeminiErrorType.TIMEOUT:
      return '타임아웃 값을 증가시키거나 더 작은 요청으로 분할하세요.';
    case GeminiErrorType.CONTENT_FILTERED:
      return '콘텐츠를 수정하거나 다른 모델을 시도하세요.';
    case GeminiErrorType.MODEL_NOT_FOUND:
      return '지원되는 모델 이름을 확인하고 올바른 모델을 사용하세요.';
    case GeminiErrorType.INVALID_REQUEST:
      return '요청 파라미터를 검증하고 올바른 형식으로 전송하세요.';
    case GeminiErrorType.NETWORK_ERROR:
      return '네트워크 연결을 확인하고 방화벽 설정을 점검하세요.';
    default:
      return '로그를 확인하고 Google 지원팀에 문의하세요.';
  }
}
