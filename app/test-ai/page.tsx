// app/test-ai/page.tsx
// AI 테스트 페이지
// Gemini API의 기본 기능들을 웹 인터페이스로 테스트할 수 있는 페이지
// 개발 및 디버깅 목적으로 사용되는 임시 테스트 페이지
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/types.ts, lib/ai/config.ts

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface TestResult {
  success: boolean;
  data?: string;
  error?: string;
  latency?: number;
  tokens?: {
    input: number;
    output: number;
    total: number;
  };
}

export default function TestAIPage() {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<TestResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [testType, setTestType] = useState<'text' | 'summary' | 'tags'>('text');

  const testGeminiAPI = async () => {
    if (!inputText.trim()) {
      alert('텍스트를 입력해주세요.');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const startTime = Date.now();
      
      let response;
      switch (testType) {
        case 'text':
          response = await fetch('/api/test-ai/generate-text', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: inputText })
          });
          break;
        case 'summary':
          response = await fetch('/api/test-ai/generate-summary', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: inputText })
          });
          break;
        case 'tags':
          response = await fetch('/api/test-ai/generate-tags', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: inputText })
          });
          break;
      }

      const data = await response.json();
      const latency = Date.now() - startTime;

      setResult({
        success: data.success,
        data: data.data,
        error: data.error,
        latency,
        tokens: data.usage ? {
          input: data.usage.inputTokens,
          output: data.usage.outputTokens,
          total: data.usage.totalTokens
        } : undefined
      });
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.'
      });
    } finally {
      setLoading(false);
    }
  };

  const testHealthCheck = async () => {
    setLoading(true);
    setResult(null);

    try {
      const startTime = Date.now();
      const response = await fetch('/api/test-ai/health-check');
      const data = await response.json();
      const latency = Date.now() - startTime;

      setResult({
        success: data.success,
        data: data.success ? 'API 연결 성공!' : 'API 연결 실패',
        error: data.error,
        latency
      });
    } catch (error) {
      setResult({
        success: false,
        error: error instanceof Error ? error.message : '헬스체크 중 오류가 발생했습니다.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">AI 테스트 페이지</h1>
          <p className="text-gray-600 mt-2">
            Gemini API의 기본 기능들을 테스트할 수 있는 페이지입니다.
          </p>
        </div>

        {/* 헬스체크 섹션 */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">API 헬스체크</h2>
          <p className="text-gray-600 mb-4">
            Gemini API 연결 상태를 확인합니다.
          </p>
          <Button 
            onClick={testHealthCheck} 
            disabled={loading}
            className="w-full sm:w-auto"
          >
            {loading ? '확인 중...' : '헬스체크 실행'}
          </Button>
        </Card>

        {/* 테스트 타입 선택 */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">테스트 타입 선택</h2>
          <div className="flex gap-4">
            <Button
              variant={testType === 'text' ? 'default' : 'outline'}
              onClick={() => setTestType('text')}
            >
              텍스트 생성
            </Button>
            <Button
              variant={testType === 'summary' ? 'default' : 'outline'}
              onClick={() => setTestType('summary')}
            >
              요약 생성
            </Button>
            <Button
              variant={testType === 'tags' ? 'default' : 'outline'}
              onClick={() => setTestType('tags')}
            >
              태그 생성
            </Button>
          </div>
        </Card>

        {/* 입력 섹션 */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">
            {testType === 'text' && '텍스트 생성 테스트'}
            {testType === 'summary' && '요약 생성 테스트'}
            {testType === 'tags' && '태그 생성 테스트'}
          </h2>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="input-text">
                {testType === 'text' && '프롬프트 입력:'}
                {testType === 'summary' && '요약할 텍스트 입력:'}
                {testType === 'tags' && '태그를 생성할 텍스트 입력:'}
              </Label>
              <Textarea
                id="input-text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  testType === 'text' 
                    ? '예: "안녕하세요, 오늘 날씨가 어떤가요?"'
                    : testType === 'summary'
                    ? '예: "이것은 매우 긴 텍스트입니다. 이 텍스트를 요약해달라고 요청하는 내용입니다..."'
                    : '예: "React와 TypeScript를 사용한 웹 개발에 대한 글입니다."'
                }
                className="mt-2"
                rows={6}
              />
            </div>

            <Button 
              onClick={testGeminiAPI} 
              disabled={loading || !inputText.trim()}
              className="w-full sm:w-auto"
            >
              {loading ? '처리 중...' : '테스트 실행'}
            </Button>
          </div>
        </Card>

        {/* 결과 섹션 */}
        {result && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">테스트 결과</h2>
            
            <div className="space-y-4">
              {/* 상태 표시 */}
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${result.success ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className={`font-medium ${result.success ? 'text-green-700' : 'text-red-700'}`}>
                  {result.success ? '성공' : '실패'}
                </span>
                {result.latency && (
                  <span className="text-gray-500 text-sm">
                    ({result.latency}ms)
                  </span>
                )}
              </div>

              {/* 에러 메시지 */}
              {result.error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <h3 className="font-medium text-red-800 mb-2">오류:</h3>
                  <p className="text-red-700 text-sm">{result.error}</p>
                </div>
              )}

              {/* 결과 데이터 */}
              {result.data && (
                <div className="bg-green-50 border border-green-200 rounded-md p-4">
                  <h3 className="font-medium text-green-800 mb-2">결과:</h3>
                  <div className="text-green-700 whitespace-pre-wrap">{result.data}</div>
                </div>
              )}

              {/* 토큰 사용량 */}
              {result.tokens && (
                <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                  <h3 className="font-medium text-blue-800 mb-2">토큰 사용량:</h3>
                  <div className="text-blue-700 text-sm space-y-1">
                    <div>입력 토큰: {result.tokens.input}</div>
                    <div>출력 토큰: {result.tokens.output}</div>
                    <div>총 토큰: {result.tokens.total}</div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* 사용법 안내 */}
        <Card className="p-6 bg-gray-50">
          <h2 className="text-xl font-semibold mb-4">사용법 안내</h2>
          <div className="space-y-2 text-sm text-gray-600">
            <p>• <strong>헬스체크:</strong> API 연결 상태를 확인합니다.</p>
            <p>• <strong>텍스트 생성:</strong> 주어진 프롬프트에 대한 응답을 생성합니다.</p>
            <p>• <strong>요약 생성:</strong> 긴 텍스트를 간단하게 요약합니다.</p>
            <p>• <strong>태그 생성:</strong> 텍스트에서 관련 태그를 추출합니다.</p>
            <p>• 환경변수 <code>GEMINI_API_KEY</code>가 설정되어 있어야 합니다.</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
