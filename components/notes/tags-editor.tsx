// components/notes/tags-editor.tsx
// 태그 편집 컴포넌트
// AI 생성 태그를 수동으로 편집할 수 있는 UI 제공
// 관련 파일: lib/notes/edit-actions.ts, components/ui/button.tsx, components/ui/input.tsx

'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { editTags } from '@/lib/notes/edit-actions'
import { Edit, Save, X, Loader2, Plus } from 'lucide-react'
import { toast } from 'sonner'

interface TagsEditorProps {
  tags: string[]
  noteId: string
  isEditing: boolean
  onEdit: () => void
  onCancel: () => void
  onSuccess: () => void
}

export function TagsEditor({
  tags,
  noteId,
  isEditing,
  onEdit,
  onCancel,
  onSuccess
}: TagsEditorProps) {
  const [editTagsValue, setEditTagsValue] = useState<string[]>(tags)
  const [newTag, setNewTag] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    setEditTagsValue(tags)
  }, [tags])

  const handleSave = async () => {
    try {
      setIsSaving(true)
      await editTags(noteId, editTagsValue)
      toast.success('태그가 저장되었습니다')
      onSuccess()
    } catch (error) {
      console.error('태그 저장 실패:', error)
      toast.error(error instanceof Error ? error.message : '태그 저장에 실패했습니다')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setEditTagsValue(tags)
    setNewTag('')
    onCancel()
  }

  const addTag = () => {
    const trimmedTag = newTag.trim()
    if (trimmedTag && !editTagsValue.includes(trimmedTag) && editTagsValue.length < 10) {
      setEditTagsValue([...editTagsValue, trimmedTag])
      setNewTag('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setEditTagsValue(editTagsValue.filter(tag => tag !== tagToRemove))
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addTag()
    }
  }

  if (!isEditing) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">AI 태그</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onEdit}
            className="text-gray-600 hover:text-gray-800"
          >
            <Edit className="w-4 h-4" />
          </Button>
        </div>
        
        {tags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, index) => (
              <Badge key={index} variant="secondary" className="text-sm">
                {tag}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 italic">태그가 없습니다.</p>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">태그 편집</h3>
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
      
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <Input
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="새 태그 입력"
            className="flex-1"
            disabled={isSaving || editTagsValue.length >= 10}
            maxLength={50}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={addTag}
            disabled={!newTag.trim() || editTagsValue.includes(newTag.trim()) || editTagsValue.length >= 10 || isSaving}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        
        <div className="flex flex-wrap gap-2 min-h-[40px] p-3 border rounded-md bg-gray-50">
          {editTagsValue.map((tag, index) => (
            <Badge
              key={index}
              variant="secondary"
              className="cursor-pointer hover:bg-red-100 hover:text-red-800 transition-colors"
              onClick={() => removeTag(tag)}
            >
              {tag}
              <X className="w-3 h-3 ml-1" />
            </Badge>
          ))}
          {editTagsValue.length === 0 && (
            <span className="text-gray-500 text-sm">태그를 추가해보세요</span>
          )}
        </div>
      </div>
      
      <div className="text-xs text-gray-500">
        팁: 태그를 클릭하면 삭제됩니다. 최대 10개까지 추가할 수 있습니다. (각 태그 최대 50자)
      </div>
    </div>
  )
}
