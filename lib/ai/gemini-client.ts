// lib/ai/gemini-client.ts
// Gemini API 클라이언트 래퍼 클래스
// Google Gemini API를 안전하고 효율적으로 사용하기 위한 래퍼
// 에러 처리, 재시도 로직, 사용량 추적 기능 포함
// 관련 파일: lib/ai/types.ts, lib/ai/config.ts, lib/ai/errors.ts, lib/ai/utils.ts

import { GoogleGenAI } from '@google/genai';
import { 
  GeminiConfig, 
  AIService, 
  GenerateTextOptions, 
  GenerateSummaryOptions, 
  GenerateTagsOptions,
  APIResponse,
  TokenUsage
} from './types';
import { getCachedConfig } from './config';
import { convertApiError, withRetry } from './errors';
import { 
  estimateTokens, 
  validateTokenLimit, 
  logAPIUsage, 
  calculateTokenUsage,
  globalCostTracker,
  globalRateLimiter
} from './utils';

export class GeminiClient implements AIService {
  private client: GoogleGenAI;
  private config: GeminiConfig;

  constructor() {
    const { gemini } = getCachedConfig();
    this.config = gemini;
    
    this.client = new GoogleGenAI({
      apiKey: this.config.apiKey
    });
  }

  async healthCheck(): Promise<boolean> {
    try {
      const startTime = Date.now();
      const result = await this.generateText('Hello');
      const latencyMs = Date.now() - startTime;

      // 헬스체크 로깅
      logAPIUsage({
        timestamp: new Date(),
        model: this.config.model,
        inputTokens: estimateTokens('Hello'),
        outputTokens: estimateTokens(result),
        latencyMs,
        success: true,
        operation: 'healthCheck'
      });

      return !!result;
    } catch (error) {
      console.error('Gemini health check failed:', error);
      return false;
    }
  }

  async generateText(prompt: string, options: GenerateTextOptions = {}): Promise<string> {
    return withRetry(async () => {
      const startTime = Date.now();
      
      // Rate limiting 체크
      if (!globalRateLimiter.canMakeRequest()) {
        const waitTime = globalRateLimiter.getWaitTime();
        throw new Error(`Rate limit exceeded. Please wait ${waitTime}ms`);
      }

      // 토큰 제한 검증
      const inputTokens = estimateTokens(prompt);
      if (!validateTokenLimit(inputTokens, this.config.maxTokens)) {
        throw new Error('Input text is too long for the current model');
      }

      globalRateLimiter.recordRequest();

      try {
        const response = await this.client.models.generateContent({
          model: this.config.model,
          contents: prompt,
          config: {
            maxOutputTokens: options.maxTokens || this.config.maxTokens,
            temperature: options.temperature || 0.7,
            topP: options.topP || 0.9,
            topK: options.topK || 40,
            stopSequences: options.stopSequences
          }
        });

        const result = response.text || '';
        const outputTokens = estimateTokens(result);
        const latencyMs = Date.now() - startTime;

        // 사용량 로깅
        const usage: TokenUsage = calculateTokenUsage(prompt, result);
        logAPIUsage({
          timestamp: new Date(),
          model: this.config.model,
          inputTokens,
          outputTokens,
          latencyMs,
          success: true,
          operation: 'generateText'
        });

        // 비용 추적
        globalCostTracker.addUsage({
          timestamp: new Date(),
          model: this.config.model,
          inputTokens,
          outputTokens,
          latencyMs,
          success: true,
          operation: 'generateText'
        });

        return result;
      } catch (error) {
        const latencyMs = Date.now() - startTime;
        
        // 에러 로깅
        logAPIUsage({
          timestamp: new Date(),
          model: this.config.model,
          inputTokens,
          outputTokens: 0,
          latencyMs,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          operation: 'generateText'
        });

        throw convertApiError(error);
      }
    });
  }

  async generateSummary(text: string, options: GenerateSummaryOptions = {}): Promise<string> {
    const maxLength = options.maxLength || 300;
    const style = options.style || 'bullet';
    const language = options.language || 'ko';

    const prompt = `다음 텍스트를 ${style} 스타일로 요약해주세요. 
요약은 ${maxLength}자 이내로 작성하고, 핵심 내용을 놓치지 않도록 해주세요.
언어: ${language}

텍스트:
${text}

요약:`;

    return this.generateText(prompt, {
      maxTokens: Math.min(maxLength / 2, 1000), // 토큰 수 추정
      temperature: 0.3 // 일관된 요약을 위해 낮은 온도
    });
  }

  async generateTags(text: string, options: GenerateTagsOptions = {}): Promise<string[]> {
    const maxTags = options.maxTags || 6;
    const categories = options.categories || ['general', 'topic', 'emotion', 'priority'];
    const language = options.language || 'ko';

    const prompt = `다음 텍스트를 분석하여 관련성 높은 태그를 ${maxTags}개 생성해주세요.

태그 생성 가이드라인:
- 일반적인 주제 (업무, 개인, 학습, 취미)
- 구체적인 토픽 (기술, 경제, 정치, 사회, 문화, 스포츠, 여행)
- 감정/상태 (긍정, 부정, 중립, 기쁨, 슬픔, 화남, 걱정)
- 우선순위 (높음, 중간, 낮음, 긴급, 일반)
- 언어: ${language}
- 2-10자 길이
- 쉼표로 구분

텍스트:
${text}

태그:`;

    const result = await this.generateText(prompt, {
      maxTokens: 200,
      temperature: 0.5
    });

    // 태그 파싱 및 정규화
    return this.parseTags(result, maxTags);
  }

  private parseTags(tagString: string, maxTags: number): string[] {
    return tagString
      .split(/[,，\n]/)
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0 && tag.length <= 50)
      .filter((tag, index, array) => array.indexOf(tag) === index) // 중복 제거
      .slice(0, maxTags);
  }

  // 고급 기능들
  async generateWithSystemInstruction(
    prompt: string, 
    systemInstruction: string,
    options: GenerateTextOptions = {}
  ): Promise<string> {
    const fullPrompt = `시스템 지시사항: ${systemInstruction}

사용자 요청: ${prompt}`;

    return this.generateText(fullPrompt, options);
  }

  async generateWithContext(
    prompt: string,
    context: string,
    options: GenerateTextOptions = {}
  ): Promise<string> {
    const contextualPrompt = `컨텍스트: ${context}

질문: ${prompt}`;

    return this.generateText(contextualPrompt, options);
  }

  // 배치 처리
  async generateBatch(
    prompts: string[],
    options: GenerateTextOptions = {}
  ): Promise<string[]> {
    const results: string[] = [];
    
    for (const prompt of prompts) {
      try {
        const result = await this.generateText(prompt, options);
        results.push(result);
      } catch (error) {
        console.error('Batch generation failed for prompt:', prompt, error);
        results.push(''); // 실패한 경우 빈 문자열
      }
    }

    return results;
  }

  // 설정 업데이트
  updateConfig(newConfig: Partial<GeminiConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  // 현재 설정 조회
  getConfig(): GeminiConfig {
    return { ...this.config };
  }

  // 사용량 통계
  getUsageStats() {
    return globalCostTracker.getUsageStats();
  }

  // 비용 정보
  getTotalCost(): number {
    return globalCostTracker.getTotalCost();
  }
}

// 싱글톤 인스턴스
let geminiClientInstance: GeminiClient | null = null;

export function getGeminiClient(): GeminiClient {
  if (!geminiClientInstance) {
    geminiClientInstance = new GeminiClient();
  }
  return geminiClientInstance;
}

// 클라이언트 초기화
export function initializeGeminiClient(): GeminiClient {
  geminiClientInstance = new GeminiClient();
  return geminiClientInstance;
}

// 클라이언트 정리 (테스트용)
export function clearGeminiClient(): void {
  geminiClientInstance = null;
}