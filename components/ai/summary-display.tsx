// components/ai/summary-display.tsx
// AI 요약 표시 컴포넌트
// 노트의 AI 생성 요약을 표시하고 관리하는 컴포넌트
// 로딩, 에러, 성공 상태를 모두 처리하는 완전한 UI 컴포넌트
// 관련 파일: components/ai/ai-loading-skeleton.tsx, components/ai/ai-error.tsx

'use client';

import { useState } from 'react';
import { RefreshCw, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useSummaryGeneration } from '@/lib/ai/hooks';
import { SummaryEditor } from '@/components/notes/summary-editor';
import { useNoteEditing } from '@/lib/notes/edit-hooks';

interface SummaryDisplayProps {
  noteId: string;
  initialSummary?: string | null;
  onSummaryChange?: (summary: string | null) => void;
  showRegenerate?: boolean;
  className?: string;
}

export function SummaryDisplay({ 
  noteId, 
  initialSummary = null, 
  onSummaryChange,
  showRegenerate = true,
  className = ''
}: SummaryDisplayProps) {
  const [isRegenerating, setIsRegenerating] = useState(false);
  const {
    summary,
    isLoading,
    error,
    generateSummary,
    regenerateSummary,
    loadSummary
  } = useSummaryGeneration(noteId);

  const {
    isSummaryEditing,
    startSummaryEditing,
    cancelSummaryEditing,
    finishSummaryEditing,
    isAnyEditing
  } = useNoteEditing(noteId);

  const currentSummary = summary || initialSummary;
  const isProcessing = isLoading || isRegenerating;

  const handleGenerate = async () => {
    try {
      setIsRegenerating(false);
      await generateSummary();
      onSummaryChange?.(summary);
    } catch (error) {
      console.error('Failed to generate summary:', error);
    }
  };

  const handleRegenerate = async () => {
    try {
      setIsRegenerating(true);
      await regenerateSummary();
      onSummaryChange?.(summary);
    } catch (error) {
      console.error('Failed to regenerate summary:', error);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleSummarySuccess = () => {
    finishSummaryEditing();
    onSummaryChange?.(currentSummary);
  };

  if (isProcessing) {
    return <SummaryLoadingSkeleton />;
  }

  if (error) {
    return <SummaryErrorState error={error} onRetry={handleGenerate} />;
  }

  if (!currentSummary) {
    return <SummaryEmptyState onGenerate={handleGenerate} />;
  }

  return (
    <Card className={className}>
      <CardContent className="pt-6">
        <SummaryEditor
          summary={currentSummary}
          noteId={noteId}
          isEditing={isSummaryEditing}
          onEdit={startSummaryEditing}
          onCancel={cancelSummaryEditing}
          onSuccess={handleSummarySuccess}
        />
        
        {!isSummaryEditing && showRegenerate && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRegenerate}
              disabled={isRegenerating || isAnyEditing}
              className="text-gray-600 hover:text-gray-800"
            >
              {isRegenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span className="ml-1">AI 재생성</span>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// 로딩 스켈레톤 컴포넌트
function SummaryLoadingSkeleton() {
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

// 에러 상태 컴포넌트
function SummaryErrorState({ 
  error, 
  onRetry 
}: { 
  error: string; 
  onRetry: () => void; 
}) {
  const getErrorMessage = (error: string) => {
    if (error.includes('API_KEY')) {
      return 'AI 서비스 설정에 문제가 있습니다. 관리자에게 문의하세요.';
    }
    if (error.includes('QUOTA_EXCEEDED')) {
      return 'AI 서비스 사용량이 초과되었습니다. 잠시 후 다시 시도해주세요.';
    }
    if (error.includes('TIMEOUT')) {
      return '요청 시간이 초과되었습니다. 다시 시도해주세요.';
    }
    if (error.includes('NETWORK')) {
      return '네트워크 연결을 확인하고 다시 시도해주세요.';
    }
    return '요약 생성 중 오류가 발생했습니다. 다시 시도해주세요.';
  };

  return (
    <Card className="border-red-200 bg-red-50">
      <CardContent className="pt-6">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-medium text-red-800 mb-1">요약 생성 실패</h3>
            <p className="text-sm text-red-700 mb-3">
              {getErrorMessage(error)}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="text-red-600 border-red-300 hover:bg-red-100"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              다시 시도
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// 빈 상태 컴포넌트
function SummaryEmptyState({ 
  onGenerate 
}: { 
  onGenerate: () => void; 
}) {
  return (
    <Card className="border-dashed border-gray-300">
      <CardContent className="pt-6">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <RefreshCw className="w-6 h-6 text-gray-400" />
          </div>
          <h3 className="font-medium text-gray-900 mb-2">AI 요약 생성</h3>
          <p className="text-sm text-gray-500 mb-4">
            AI가 노트 내용을 분석하여 자동으로 요약을 생성합니다.
          </p>
          <Button onClick={onGenerate} className="bg-blue-600 hover:bg-blue-700">
            <RefreshCw className="w-4 h-4 mr-2" />
            요약 생성하기
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
