// app/api/test-ai/generate-text/route.ts
// AI 텍스트 생성 API 엔드포인트
// Gemini API를 사용하여 텍스트를 생성하는 API
// 개발 및 디버깅 목적으로 사용되는 테스트 API
// 관련 파일: lib/ai/gemini-client.ts, app/test-ai/page.tsx

import { NextRequest, NextResponse } from 'next/server';
import { getGeminiClient } from '@/lib/ai/gemini-client';
import { GenerateTextOptions } from '@/lib/ai/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, options } = body;

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({
        success: false,
        error: '프롬프트가 필요합니다.'
      }, { status: 400 });
    }

    const client = getGeminiClient();
    const startTime = Date.now();
    const text = await client.generateText(prompt, options as GenerateTextOptions);
    const latencyMs = Date.now() - startTime;

    const result = {
      success: true,
      text,
      latencyMs
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('[Generate Text API] Error:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '텍스트 생성 중 오류가 발생했습니다.',
      latencyMs: 0
    }, { status: 500 });
  }
}
