// components/ai/regenerate-button.tsx
// AI 결과 재생성 버튼 컴포넌트
// 요약이나 태그를 재생성할 수 있는 버튼과 확인 다이얼로그
// 재생성 횟수 제한과 사용자 확인 기능 포함
// 관련 파일: components/ai/regenerate-confirm-dialog.tsx

'use client';

import { useState } from 'react';
import { RefreshCw, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

interface RegenerateButtonProps {
  type: 'summary' | 'tags';
  noteId: string;
  onRegenerate: () => void;
  isRegenerating: boolean;
  regenerationCount: number;
  maxRegenerations?: number;
  className?: string;
}

export function RegenerateButton({
  type,
  noteId,
  onRegenerate,
  isRegenerating,
  regenerationCount,
  maxRegenerations = 5,
  className = ''
}: RegenerateButtonProps) {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  
  const isDisabled = isRegenerating || regenerationCount >= maxRegenerations;
  const remainingCount = maxRegenerations - regenerationCount;

  const handleClick = () => {
    if (regenerationCount >= maxRegenerations) {
      // 토스트 알림 대신 콘솔 로그 (실제로는 toast 라이브러리 사용)
      console.log(`재생성 횟수 제한에 도달했습니다. (최대 ${maxRegenerations}회)`);
      return;
    }
    setShowConfirmDialog(true);
  };

  const handleConfirm = () => {
    onRegenerate();
    setShowConfirmDialog(false);
  };

  const typeText = type === 'summary' ? '요약' : '태그';

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleClick}
        disabled={isDisabled}
        className={`text-gray-600 hover:text-gray-800 ${className}`}
      >
        {isRegenerating ? (
          <div className="flex items-center space-x-1">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>재생성 중...</span>
          </div>
        ) : (
          <div className="flex items-center space-x-1">
            <RefreshCw className="w-4 h-4" />
            <span>재생성</span>
            {regenerationCount > 0 && (
              <span className="text-xs text-gray-500 ml-1">
                ({regenerationCount}/{maxRegenerations})
              </span>
            )}
          </div>
        )}
      </Button>

      <RegenerateConfirmDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        onConfirm={handleConfirm}
        type={type}
        remainingCount={remainingCount}
        maxRegenerations={maxRegenerations}
      />
    </>
  );
}

// 재생성 확인 다이얼로그
interface RegenerateConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  type: 'summary' | 'tags';
  remainingCount: number;
  maxRegenerations: number;
}

function RegenerateConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  type,
  remainingCount,
  maxRegenerations
}: RegenerateConfirmDialogProps) {
  const typeText = type === 'summary' ? '요약' : '태그';
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RefreshCw className="w-5 h-5" />
            AI {typeText} 재생성
          </DialogTitle>
          <DialogDescription>
            현재 {typeText}을(를) 다시 생성하시겠습니까?
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium mb-2">주의사항:</p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>현재 {typeText}이(가) 새로운 결과로 교체됩니다</li>
                  <li>재생성 가능 횟수: {remainingCount}회 남음</li>
                  <li>재생성 중에는 취소할 수 있습니다</li>
                  <li>이전 결과는 복원할 수 없습니다</li>
                </ul>
              </div>
            </div>
          </div>

          {remainingCount <= 2 && (
            <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-orange-600" />
                <span className="text-sm text-orange-800">
                  재생성 횟수가 {remainingCount}회 남았습니다. 신중하게 결정해주세요.
                </span>
              </div>
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            취소
          </Button>
          <Button 
            onClick={onConfirm} 
            className="bg-blue-600 hover:bg-blue-700"
            disabled={remainingCount <= 0}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            재생성하기
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// 재생성 진행 상태 표시 컴포넌트
interface RegenerationProgressProps {
  type: 'summary' | 'tags';
  onCancel: () => void;
  progress?: number;
}

export function RegenerationProgress({ 
  type, 
  onCancel, 
  progress 
}: RegenerationProgressProps) {
  const typeText = type === 'summary' ? '요약' : '태그';
  
  return (
    <div className="space-y-3 p-4 border border-blue-200 bg-blue-50 rounded-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent" />
          <span className="font-medium text-blue-800">{typeText} 재생성 중</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onCancel}
          className="text-blue-600 hover:text-blue-800"
        >
          취소
        </Button>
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
        AI가 새로운 {typeText}을(를) 생성하고 있습니다...
      </div>
    </div>
  );
}

// 재생성 완료 상태 컴포넌트
interface RegenerationCompleteProps {
  type: 'summary' | 'tags';
  duration?: number;
  onRegenerate?: () => void;
}

export function RegenerationComplete({ 
  type, 
  duration, 
  onRegenerate 
}: RegenerationCompleteProps) {
  const typeText = type === 'summary' ? '요약' : '태그';
  
  return (
    <div className="space-y-2 p-3 border border-green-200 bg-green-50 rounded-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full" />
          </div>
          <span className="text-sm font-medium text-green-800">
            {typeText} 재생성 완료
          </span>
        </div>
        
        {onRegenerate && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRegenerate}
            className="text-green-600 hover:text-green-800"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        )}
      </div>
      
      {duration && (
        <div className="text-xs text-green-600">
          {Math.round(duration / 1000)}초 소요
        </div>
      )}
    </div>
  );
}
