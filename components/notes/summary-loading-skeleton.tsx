// components/notes/summary-loading-skeleton.tsx
// 요약 로딩 스켈레톤 컴포넌트
// 요약 생성 중에 표시되는 로딩 상태 UI
// 관련 파일: components/notes/summary-display.tsx

import React from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { FileText } from 'lucide-react'

export function SummaryLoadingSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileText className="w-4 h-4 text-blue-600" />
          <h3 className="font-medium text-gray-900">AI 요약</h3>
        </div>
        <Skeleton className="h-8 w-20" />
      </div>
      
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-start space-x-2">
            <Skeleton className="h-4 w-4 rounded-full mt-1 flex-shrink-0" />
            <Skeleton className="h-4 flex-1" />
          </div>
        ))}
      </div>
      
      <div className="flex items-center space-x-2 text-sm text-blue-600">
        <div className="animate-spin rounded-full h-3 w-3 border-2 border-blue-600 border-t-transparent" />
        <span>AI가 요약을 생성하고 있습니다...</span>
      </div>
    </div>
  )
}

