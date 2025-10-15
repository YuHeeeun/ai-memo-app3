// components/ai/ai-loading-skeleton.tsx
// AI 로딩 상태 스켈레톤 UI 컴포넌트
// AI 처리 중에 표시할 스켈레톤 UI 컴포넌트들
// 사용자 경험을 향상시키는 로딩 상태 표시
// 관련 파일: components/ai/summary-display.tsx, components/ai/tag-display.tsx

import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

// 요약 로딩 스켈레톤
export function SummaryLoadingSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-8 w-20" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-start space-x-2">
              <Skeleton className="h-4 w-4 rounded-full mt-1 flex-shrink-0" />
              <Skeleton className="h-4 flex-1" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// 태그 로딩 스켈레톤
export function TagsLoadingSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-8 w-20" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-6 w-16 rounded-full" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// AI 처리 중 표시 컴포넌트
interface AIProcessingProps {
  type: 'summary' | 'tags';
  progress?: number;
  onCancel?: () => void;
}

export function AIProcessing({ type, progress, onCancel }: AIProcessingProps) {
  const statusText = type === 'summary' ? '요약 생성 중' : '태그 생성 중';
  
  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardContent className="pt-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent" />
              <span className="font-medium text-blue-800">{statusText}</span>
            </div>
            {onCancel && (
              <button
                onClick={onCancel}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                취소
              </button>
            )}
          </div>
          
          {progress !== undefined && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-blue-700">진행률</span>
                <span className="text-blue-600">{progress}%</span>
              </div>
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}
          
          <div className="text-sm text-blue-700">
            AI가 {type === 'summary' ? '노트를 분석하여 요약을 생성' : '노트를 분석하여 태그를 생성'}하고 있습니다...
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// 진행률 표시 컴포넌트
interface AIProgressProps {
  progress: number;
  status: string;
  duration?: number;
}

export function AIProgress({ progress, status, duration }: AIProgressProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">{status}</span>
        <span className="text-gray-500">{progress}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      {duration && (
        <div className="text-xs text-gray-500">
          {Math.round(duration / 1000)}초 경과
        </div>
      )}
    </div>
  );
}

// 일반적인 로딩 스켈레톤
export function GeneralLoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Skeleton className="h-4 w-4 rounded-full" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  );
}

// 카드 형태의 로딩 스켈레톤
export function CardLoadingSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-32" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-3/5" />
        </div>
      </CardContent>
    </Card>
  );
}
