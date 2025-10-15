// components/notes/summary-editor.tsx
// 요약 편집 컴포넌트
// AI 생성 요약을 수동으로 편집할 수 있는 UI 제공
// 관련 파일: lib/notes/edit-actions.ts, components/ui/button.tsx, components/ui/textarea.tsx

'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { editSummary } from '@/lib/notes/edit-actions'
import { Edit, Save, X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface SummaryEditorProps {
  summary: string | null
  noteId: string
  isEditing: boolean
  onEdit: () => void
  onCancel: () => void
  onSuccess: () => void
}

export function SummaryEditor({
  summary,
  noteId,
  isEditing,
  onEdit,
  onCancel,
  onSuccess
}: SummaryEditorProps) {
  const [editContent, setEditContent] = useState(summary || '')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    setEditContent(summary || '')
  }, [summary])

  const handleSave = async () => {
    try {
      setIsSaving(true)
      await editSummary(noteId, editContent)
      toast.success('요약이 저장되었습니다')
      onSuccess()
    } catch (error) {
      console.error('요약 저장 실패:', error)
      toast.error(error instanceof Error ? error.message : '요약 저장에 실패했습니다')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setEditContent(summary || '')
    onCancel()
  }

  if (!isEditing) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">AI 요약</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onEdit}
            className="text-gray-600 hover:text-gray-800"
          >
            <Edit className="w-4 h-4" />
          </Button>
        </div>
        
        {summary ? (
          <div className="prose prose-sm max-w-none">
            <ul className="list-disc list-inside space-y-1 text-gray-700">
              {summary.split('\n').map((point, index) => (
                <li key={index}>{point.trim()}</li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-gray-500 italic">요약이 없습니다.</p>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">요약 편집</h3>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCancel}
            disabled={isSaving}
          >
            <X className="w-4 h-4 mr-1" />
            취소
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                저장 중...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-1" />
                저장
              </>
            )}
          </Button>
        </div>
      </div>
      
      <Textarea
        value={editContent}
        onChange={(e) => setEditContent(e.target.value)}
        placeholder="요약을 입력하세요. 각 줄은 불릿 포인트로 표시됩니다."
        rows={6}
        className="resize-none"
        disabled={isSaving}
      />
      
      <div className="text-xs text-gray-500">
        팁: 각 줄을 별도의 불릿 포인트로 작성하세요. 최대 2000자까지 입력 가능합니다.
      </div>
    </div>
  )
}
