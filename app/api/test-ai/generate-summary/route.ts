// app/api/test-ai/generate-summary/route.ts
// AI 요약 생성 API 엔드포인트
// Gemini API를 사용하여 텍스트 요약을 생성하는 API
// 개발 및 디버깅 목적으로 사용되는 테스트 API
// 관련 파일: lib/ai/gemini-client.ts, app/test-ai/page.tsx

import { NextRequest, NextResponse } from 'next/server';
import { getGeminiClient } from '@/lib/ai/gemini-client';
import { GenerateSummaryOptions } from '@/lib/ai/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, options } = body;

    if (!text || typeof text !== 'string') {
      return NextResponse.json({
        success: false,
        error: '요약할 텍스트가 필요합니다.'
      }, { status: 400 });
    }

    const client = getGeminiClient();
    const startTime = Date.now();
    
    const summary = await client.generateSummary(text, options as GenerateSummaryOptions);
    const latencyMs = Date.now() - startTime;

    // 토큰 사용량 계산
    const { calculateTokenUsage } = await import('@/lib/ai/utils');
    const usage = calculateTokenUsage(text, summary);

    return NextResponse.json({
      success: true,
      data: summary,
      usage,
      latencyMs
    });
  } catch (error) {
    console.error('[Generate Summary API] Error:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '요약 생성 중 오류가 발생했습니다.',
      latencyMs: 0
    }, { status: 500 });
  }
}
