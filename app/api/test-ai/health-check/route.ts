// app/api/test-ai/health-check/route.ts
// AI 헬스체크 API 엔드포인트
// Gemini API 연결 상태를 확인하는 API
// 개발 및 디버깅 목적으로 사용되는 테스트 API
// 관련 파일: lib/ai/gemini-client.ts, app/test-ai/page.tsx

import { NextRequest, NextResponse } from 'next/server';
import { getGeminiClient } from '@/lib/ai/gemini-client';

export async function GET(request: NextRequest) {
  try {
    const client = getGeminiClient();
    const isHealthy = await client.healthCheck();

    return NextResponse.json({
      success: isHealthy,
      message: isHealthy ? 'API 연결 성공' : 'API 연결 실패',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('[Health Check API] Error:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
