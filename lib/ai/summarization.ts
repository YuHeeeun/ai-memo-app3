// lib/ai/summarization.ts
// AI 요약 생성 서비스
// 노트 내용을 분석하여 자동으로 요약을 생성하는 서비스
// Gemini API를 사용한 고품질 요약 생성
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/types.ts, lib/ai/utils.ts

import { getGeminiClient } from './gemini-client';
import { GenerateSummaryOptions } from './types';
import { preprocessText, postprocessText, createPromptTemplate, PROMPT_TEMPLATES } from './utils';

export async function generateNoteSummary(
  noteContent: string, 
  options: GenerateSummaryOptions = {}
): Promise<string> {
  const client = getGeminiClient();
  
  // 텍스트 전처리
  const processedText = preprocessText(noteContent);
  
  // 최소 길이 체크
  if (processedText.length < 50) {
    throw new Error('노트 내용이 너무 짧습니다. 최소 50자 이상이 필요합니다.');
  }

  // 요약 생성
  const summary = await client.generateSummary(processedText, {
    style: options.style || 'bullet',
    maxLength: options.maxLength || 300,
    language: options.language || 'ko'
  });

  // 텍스트 후처리
  return postprocessText(summary);
}

export async function generateDetailedSummary(
  noteContent: string,
  options: GenerateSummaryOptions = {}
): Promise<string> {
  const client = getGeminiClient();
  
  const processedText = preprocessText(noteContent);
  
  if (processedText.length < 100) {
    throw new Error('상세 요약을 위해서는 최소 100자 이상이 필요합니다.');
  }

  const summary = await client.generateSummary(processedText, {
    style: 'detailed',
    maxLength: options.maxLength || 500,
    language: options.language || 'ko'
  });

  return postprocessText(summary);
}

export async function generateBriefSummary(
  noteContent: string,
  options: GenerateSummaryOptions = {}
): Promise<string> {
  const client = getGeminiClient();
  
  const processedText = preprocessText(noteContent);
  
  if (processedText.length < 30) {
    throw new Error('간단한 요약을 위해서는 최소 30자 이상이 필요합니다.');
  }

  const summary = await client.generateSummary(processedText, {
    style: 'brief',
    maxLength: options.maxLength || 100,
    language: options.language || 'ko'
  });

  return postprocessText(summary);
}

// 요약 품질 검증
export function validateSummaryQuality(summary: string, originalText: string): {
  isValid: boolean;
  score: number;
  issues: string[];
} {
  const issues: string[] = [];
  let score = 100;

  // 길이 검증
  if (summary.length < 20) {
    issues.push('요약이 너무 짧습니다');
    score -= 30;
  }

  if (summary.length > originalText.length * 0.5) {
    issues.push('요약이 너무 깁니다');
    score -= 20;
  }

  // 불릿 포인트 형식 검증
  const bulletPoints = summary.split('\n').filter(line => 
    line.trim().startsWith('•') || 
    line.trim().startsWith('-') || 
    line.trim().startsWith('*')
  );

  if (bulletPoints.length < 2) {
    issues.push('불릿 포인트가 부족합니다');
    score -= 15;
  }

  if (bulletPoints.length > 8) {
    issues.push('불릿 포인트가 너무 많습니다');
    score -= 10;
  }

  // 중복 내용 검증
  const lines = summary.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  const uniqueLines = [...new Set(lines)];
  
  if (lines.length !== uniqueLines.length) {
    issues.push('중복된 내용이 있습니다');
    score -= 10;
  }

  // 빈 줄 검증
  if (summary.includes('\n\n\n')) {
    issues.push('과도한 빈 줄이 있습니다');
    score -= 5;
  }

  return {
    isValid: issues.length === 0,
    score: Math.max(0, score),
    issues
  };
}

// 요약 스타일별 템플릿
export const SUMMARY_TEMPLATES = {
  bullet: `다음 노트 내용을 3-6개의 불릿 포인트로 요약해주세요.
각 포인트는 핵심 내용을 간결하게 표현하고, 중요한 정보를 놓치지 않도록 해주세요.

노트 내용:
{{text}}

요약:`,
  
  detailed: `다음 노트 내용을 상세하게 요약해주세요.
문단별로 구성하고, 각 문단은 2-3문장으로 작성해주세요.

노트 내용:
{{text}}

상세 요약:`,
  
  brief: `다음 노트 내용을 2-3문장으로 간단히 요약해주세요.

노트 내용:
{{text}}

간단 요약:`
};

// 요약 생성 헬퍼 함수
export async function generateSummaryWithTemplate(
  noteContent: string,
  template: keyof typeof SUMMARY_TEMPLATES,
  options: GenerateSummaryOptions = {}
): Promise<string> {
  const client = getGeminiClient();
  
  const processedText = preprocessText(noteContent);
  const prompt = createPromptTemplate(SUMMARY_TEMPLATES[template], {
    text: processedText
  });

  const summary = await client.generateText(prompt, {
    maxTokens: options.maxLength ? Math.min(options.maxLength / 2, 1000) : 500,
    temperature: 0.3
  });

  return postprocessText(summary);
}