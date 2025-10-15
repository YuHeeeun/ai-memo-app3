// components/notes/summary-display.tsx
// 요약 표시 컴포넌트
// AI가 생성한 요약을 표시하고 재생성 기능을 제공
// 관련 파일: lib/notes/summary-actions.ts, components/ui/button.tsx

'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { RefreshCw, AlertCircle, FileText } from 'lucide-react'
import { SummaryLoadingSkeleton } from './summary-loading-skeleton'
import { SummaryErrorState } from './summary-error-state'
import { SummaryEmptyState } from './summary-empty-state'

interface SummaryDisplayProps {
  summary: string | null
  isLoading: boolean
  error?: string
  onRegenerate?: () => void
  className?: string
}

export function SummaryDisplay({ 
  summary, 
  isLoading, 
  error, 
  onRegenerate,
  className = ''
}: SummaryDisplayProps) {
  if (isLoading) {
    return <SummaryLoadingSkeleton />
  }
  
  if (error) {
    return <SummaryErrorState error={error} onRetry={onRegenerate} />
  }
  
  if (!summary) {
    return <SummaryEmptyState onGenerate={onRegenerate} />
  }
  
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileText className="w-4 h-4 text-blue-600" />
          <h3 className="font-medium text-gray-900">AI 요약</h3>
        </div>
        {onRegenerate && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onRegenerate}
            className="text-gray-600 hover:text-gray-800"
          >
            <RefreshCw className="w-4 h-4 mr-1" />
            재생성
          </Button>
        )}
      </div>
      
      <div className="prose prose-sm max-w-none">
        <ul className="list-disc list-inside space-y-1 text-gray-700">
          {summary.split('\n').map((point, index) => (
            <li key={index} className="leading-relaxed">
              {point.trim()}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

