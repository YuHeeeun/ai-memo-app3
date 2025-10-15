// components/notes/note-card.tsx
// 노트 카드 컴포넌트
// 노트 목록에서 개별 노트를 표시하는 카드 컴포넌트
// 관련 파일: lib/db/schema/notes.ts, lib/db/schema/summaries.ts

import React from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, FileText, Sparkles, Tag, Trash2, Edit } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ko } from 'date-fns/locale'
import { DeleteNoteButton } from './delete-note-button'

interface NoteCardProps {
  id: string
  title: string
  content: string
  summary?: string | null
  tags?: string[]
  createdAt: Date
  updatedAt: Date
  hasSummary?: boolean
  isSummaryLoading?: boolean
  hasTags?: boolean
  isTagsLoading?: boolean
  onDelete?: (noteId: string) => void
}

export function NoteCard({
  id,
  title,
  content,
  summary,
  tags = [],
  createdAt,
  updatedAt,
  hasSummary = false,
  isSummaryLoading = false,
  hasTags = false,
  isTagsLoading = false,
  onDelete
}: NoteCardProps) {
  const formatDate = (date: Date) => {
    return formatDistanceToNow(date, { 
      addSuffix: true, 
      locale: ko 
    })
  }

  const truncateText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  const getPreviewText = () => {
    if (isSummaryLoading) {
      return 'AI가 요약을 생성하고 있습니다...'
    }
    
    if (summary) {
      return summary.split('\n')[0] // 첫 번째 요약 포인트만 표시
    }
    
    return truncateText(content || '')
  }

  return (
    <Card className="hover:shadow-lg transition-shadow h-full group">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <Link href={`/notes/${id}`} className="flex-1">
            <CardTitle className="text-lg font-semibold line-clamp-2 cursor-pointer">
              {title}
            </CardTitle>
          </Link>
          <div className="flex items-center space-x-2 ml-2">
            {hasSummary && (
              <Badge variant="secondary" className="text-xs">
                <Sparkles className="w-3 h-3 mr-1" />
                AI 요약
              </Badge>
            )}
            {isSummaryLoading && (
              <Badge variant="outline" className="text-xs">
                <div className="animate-spin rounded-full h-3 w-3 border-2 border-blue-600 border-t-transparent mr-1" />
                요약 생성 중
              </Badge>
            )}
            {hasTags && (
              <Badge variant="secondary" className="text-xs">
                <Tag className="w-3 h-3 mr-1" />
                AI 태그
              </Badge>
            )}
            {isTagsLoading && (
              <Badge variant="outline" className="text-xs">
                <div className="animate-spin rounded-full h-3 w-3 border-2 border-green-600 border-t-transparent mr-1" />
                태그 생성 중
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
        
      <CardContent className="pt-0">
        <div className="space-y-3">
          <Link href={`/notes/${id}`}>
            <div className="text-sm text-gray-600 line-clamp-3 cursor-pointer">
              {getPreviewText()}
            </div>
          </Link>
          
          {/* AI 태그 표시 */}
          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {tags.slice(0, 3).map((tag, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  <Tag className="w-2 h-2 mr-1" />
                  {tag}
                </Badge>
              ))}
              {tags.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{tags.length - 3}
                </Badge>
              )}
            </div>
          )}
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <div className="flex items-center space-x-1">
                <Calendar className="w-3 h-3" />
                <span>{formatDate(updatedAt)}</span>
              </div>
              <div className="flex items-center space-x-1">
                <FileText className="w-3 h-3" />
                <span>{content?.length || 0}자</span>
              </div>
            </div>
            
            {/* 액션 버튼들 - 호버 시에만 표시 */}
            <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Link href={`/notes/${id}/edit`}>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                  <Edit className="w-3 h-3" />
                </Button>
              </Link>
              {onDelete && (
                <DeleteNoteButton
                  noteId={id}
                  noteTitle={title}
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0"
                  onDelete={() => onDelete?.(id)}
                />
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}