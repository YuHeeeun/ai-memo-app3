// components/notes/note-actions.tsx
// 노트 액션 컴포넌트
// 노트 편집, 삭제, 요약 재생성 등의 액션을 제공
// 관련 파일: lib/notes/actions.ts, lib/notes/summary-actions.ts

'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator 
} from '@/components/ui/dropdown-menu'
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { 
  MoreVertical, 
  Edit, 
  Trash2, 
  RefreshCw, 
  Sparkles,
  Copy 
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { deleteNote } from '@/lib/notes/actions'
import { regenerateSummaryAction } from '@/lib/notes/summary-actions'

interface NoteActionsProps {
  noteId: string
  onEdit?: () => void
  onSummaryRegenerate?: () => void
}

export function NoteActions({ 
  noteId, 
  onEdit, 
  onSummaryRegenerate 
}: NoteActionsProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const handleEdit = () => {
    if (onEdit) {
      onEdit()
    } else {
      router.push(`/notes/${noteId}/edit`)
    }
  }

  const handleDelete = async () => {
    try {
      setIsDeleting(true)
      const result = await deleteNote(noteId)
      
      if (result.success) {
        toast.success('노트가 삭제되었습니다')
        router.push('/notes')
      } else {
        toast.error(result.error || '노트 삭제에 실패했습니다')
      }
    } catch (error) {
      console.error('Delete error:', error)
      toast.error('노트 삭제 중 오류가 발생했습니다')
    } finally {
      setIsDeleting(false)
      setShowDeleteDialog(false)
    }
  }

  const handleRegenerateSummary = async () => {
    try {
      setIsRegenerating(true)
      const result = await regenerateSummaryAction(noteId)
      
      if (result.success) {
        toast.success('요약이 재생성되었습니다')
        if (onSummaryRegenerate) {
          onSummaryRegenerate()
        }
        router.refresh()
      } else {
        toast.error(result.error || '요약 재생성에 실패했습니다')
      }
    } catch (error) {
      console.error('Regenerate error:', error)
      toast.error('요약 재생성 중 오류가 발생했습니다')
    } finally {
      setIsRegenerating(false)
    }
  }

  const handleCopyLink = () => {
    const url = `${window.location.origin}/notes/${noteId}`
    navigator.clipboard.writeText(url)
    toast.success('링크가 복사되었습니다')
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleEdit}>
            <Edit className="w-4 h-4 mr-2" />
            편집
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleRegenerateSummary} disabled={isRegenerating}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isRegenerating ? 'animate-spin' : ''}`} />
            {isRegenerating ? '재생성 중...' : '요약 재생성'}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleCopyLink}>
            <Copy className="w-4 h-4 mr-2" />
            링크 복사
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={() => setShowDeleteDialog(true)}
            className="text-red-600 focus:text-red-600"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            삭제
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>노트 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              이 노트를 삭제하시겠습니까? 삭제된 노트는 복구할 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? '삭제 중...' : '삭제'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

