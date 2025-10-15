// lib/notes/edit-hooks.ts
// 편집 상태 관리를 위한 React 훅들
// 요약과 태그 편집 상태를 중앙에서 관리
// 관련 파일: components/notes/summary-editor.tsx, components/notes/tags-editor.tsx

'use client'

import { useState, useCallback } from 'react'

export function useNoteEditing(noteId: string) {
  const [isSummaryEditing, setIsSummaryEditing] = useState(false)
  const [isTagsEditing, setIsTagsEditing] = useState(false)

  const startSummaryEditing = useCallback(() => {
    setIsSummaryEditing(true)
    setIsTagsEditing(false) // 다른 편집 모드 종료
  }, [])

  const startTagsEditing = useCallback(() => {
    setIsTagsEditing(true)
    setIsSummaryEditing(false) // 다른 편집 모드 종료
  }, [])

  const cancelSummaryEditing = useCallback(() => {
    setIsSummaryEditing(false)
  }, [])

  const cancelTagsEditing = useCallback(() => {
    setIsTagsEditing(false)
  }, [])

  const finishSummaryEditing = useCallback(() => {
    setIsSummaryEditing(false)
  }, [])

  const finishTagsEditing = useCallback(() => {
    setIsTagsEditing(false)
  }, [])

  const cancelAllEditing = useCallback(() => {
    setIsSummaryEditing(false)
    setIsTagsEditing(false)
  }, [])

  return {
    isSummaryEditing,
    isTagsEditing,
    isAnyEditing: isSummaryEditing || isTagsEditing,
    startSummaryEditing,
    startTagsEditing,
    cancelSummaryEditing,
    cancelTagsEditing,
    finishSummaryEditing,
    finishTagsEditing,
    cancelAllEditing
  }
}
