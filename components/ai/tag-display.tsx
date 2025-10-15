// components/ai/tag-display.tsx
// AI 태그 표시 컴포넌트
// 노트의 AI 생성 태그를 표시하고 관리하는 컴포넌트
// 로딩, 에러, 성공 상태를 모두 처리하는 완전한 UI 컴포넌트
// 관련 파일: components/ai/ai-loading-skeleton.tsx, components/ai/ai-error.tsx

'use client';

import { useState } from 'react';
import { RefreshCw, AlertCircle, CheckCircle, Loader2, Tag as TagIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { useTagsGeneration } from '@/lib/ai/hooks';

interface TagDisplayProps {
  noteId: string;
  initialTags?: string[];
  onTagsChange?: (tags: string[]) => void;
  onTagClick?: (tag: string) => void;
  showRegenerate?: boolean;
  className?: string;
}

export function TagDisplay({ 
  noteId, 
  initialTags = [], 
  onTagsChange,
  onTagClick,
  showRegenerate = true,
  className = ''
}: TagDisplayProps) {
  const [isRegenerating, setIsRegenerating] = useState(false);
  const {
    tags,
    isLoading,
    error,
    generateTags,
    regenerateTags,
    loadTags
  } = useTagsGeneration(noteId);

  const currentTags = tags.length > 0 ? tags : initialTags;
  const isProcessing = isLoading || isRegenerating;

  const handleGenerate = async () => {
    try {
      setIsRegenerating(false);
      await generateTags();
      onTagsChange?.(tags);
    } catch (error) {
      console.error('Failed to generate tags:', error);
    }
  };

  const handleRegenerate = async () => {
    try {
      setIsRegenerating(true);
      await regenerateTags();
      onTagsChange?.(tags);
    } catch (error) {
      console.error('Failed to regenerate tags:', error);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleTagClick = (tag: string) => {
    onTagClick?.(tag);
  };

  if (isProcessing) {
    return <TagsLoadingSkeleton />;
  }

  if (error) {
    return <TagsErrorState error={error} onRetry={handleGenerate} />;
  }

  if (!currentTags || currentTags.length === 0) {
    return <TagsEmptyState onGenerate={handleGenerate} />;
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            AI 태그
          </CardTitle>
          {showRegenerate && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRegenerate}
              disabled={isRegenerating}
              className="text-gray-600 hover:text-gray-800"
            >
              {isRegenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span className="ml-1">재생성</span>
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {currentTags.map((tag, index) => (
            <Badge
              key={index}
              variant="secondary"
              className="cursor-pointer hover:bg-blue-100 hover:text-blue-800 transition-colors"
              onClick={() => handleTagClick(tag)}
            >
              <TagIcon className="w-3 h-3 mr-1" />
              {tag}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// 로딩 스켈레톤 컴포넌트
function TagsLoadingSkeleton() {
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

// 에러 상태 컴포넌트
function TagsErrorState({ 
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
    return '태그 생성 중 오류가 발생했습니다. 다시 시도해주세요.';
  };

  return (
    <Card className="border-red-200 bg-red-50">
      <CardContent className="pt-6">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-medium text-red-800 mb-1">태그 생성 실패</h3>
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
function TagsEmptyState({ 
  onGenerate 
}: { 
  onGenerate: () => void; 
}) {
  return (
    <Card className="border-dashed border-gray-300">
      <CardContent className="pt-6">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <TagIcon className="w-6 h-6 text-gray-400" />
          </div>
          <h3 className="font-medium text-gray-900 mb-2">AI 태그 생성</h3>
          <p className="text-sm text-gray-500 mb-4">
            AI가 노트 내용을 분석하여 자동으로 관련 태그를 생성합니다.
          </p>
          <Button onClick={onGenerate} className="bg-blue-600 hover:bg-blue-700">
            <TagIcon className="w-4 h-4 mr-2" />
            태그 생성하기
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
