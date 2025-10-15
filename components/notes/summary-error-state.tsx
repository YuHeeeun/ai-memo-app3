// components/notes/summary-error-state.tsx
// 요약 에러 상태 컴포넌트
// 요약 생성 실패 시 표시되는 에러 상태 UI
// 관련 파일: components/notes/summary-display.tsx

import React from 'react'
import { Button } from '@/components/ui/button'
import { AlertCircle, RefreshCw } from 'lucide-react'

interface SummaryErrorStateProps {
  error: string
  onRetry?: () => void
}

export function SummaryErrorState({ error, onRetry }: SummaryErrorStateProps) {
  const getErrorMessage = (error: string) => {
    if (error.includes('API_KEY')) {
      return 'AI 서비스 설정에 문제가 있습니다. 관리자에게 문의하세요.'
    }
    if (error.includes('QUOTA_EXCEEDED')) {
      return 'AI 서비스 사용량이 초과되었습니다. 잠시 후 다시 시도해주세요.'
    }
    if (error.includes('TIMEOUT')) {
      return '요청 시간이 초과되었습니다. 다시 시도해주세요.'
    }
    if (error.includes('NETWORK')) {
      return '네트워크 연결을 확인하고 다시 시도해주세요.'
    }
    return '요약 생성 중 오류가 발생했습니다. 다시 시도해주세요.'
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <AlertCircle className="w-4 h-4 text-red-600" />
        <h3 className="font-medium text-gray-900">AI 요약</h3>
      </div>
      
      <div className="p-4 border border-red-200 bg-red-50 rounded-lg">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h4 className="font-medium text-red-800 mb-1">요약 생성 실패</h4>
            <p className="text-sm text-red-700 mb-3">
              {getErrorMessage(error)}
            </p>
            {onRetry && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="text-red-600 border-red-300 hover:bg-red-100"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                다시 시도
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

