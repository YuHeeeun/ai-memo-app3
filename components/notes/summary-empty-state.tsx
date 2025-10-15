// components/notes/summary-empty-state.tsx
// 요약 빈 상태 컴포넌트
// 요약이 없을 때 표시되는 빈 상태 UI
// 관련 파일: components/notes/summary-display.tsx

import React from 'react'
import { Button } from '@/components/ui/button'
import { FileText, Sparkles } from 'lucide-react'

interface SummaryEmptyStateProps {
  onGenerate?: () => void
}

export function SummaryEmptyState({ onGenerate }: SummaryEmptyStateProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <FileText className="w-4 h-4 text-gray-400" />
        <h3 className="font-medium text-gray-900">AI 요약</h3>
      </div>
      
      <div className="p-6 border border-dashed border-gray-300 rounded-lg text-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-gray-400" />
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-1">요약이 없습니다</h4>
            <p className="text-sm text-gray-500 mb-4">
              AI가 노트 내용을 분석하여 자동으로 요약을 생성합니다
            </p>
            {onGenerate && (
              <Button
                variant="outline"
                size="sm"
                onClick={onGenerate}
                className="text-blue-600 border-blue-300 hover:bg-blue-50"
              >
                <Sparkles className="w-4 h-4 mr-1" />
                요약 생성하기
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

