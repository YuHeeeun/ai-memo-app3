// lib/notes/summary-actions.ts
// 요약 관련 서버 액션들
// 요약 생성, 재생성, 삭제 등의 서버 액션을 제공
// 관련 파일: lib/ai/summarization.ts, lib/notes/summary-queries.ts

import { revalidatePath } from 'next/cache'
import { generateNoteSummary, validateSummaryQuality } from '@/lib/ai/summarization'
import { 
  getSummaryByNoteId, 
  createSummary, 
  updateSummary, 
  deleteSummary 
} from './summary-queries'
import { getNoteById } from './note-queries'

/**
 * 노트에 대한 요약 생성
 */
export async function generateSummaryAction(noteId: string): Promise<{
  success: boolean
  summary?: string
  error?: string
}> {
  try {
    // 노트 존재 확인
    const note = await getNoteById(noteId)
    if (!note) {
      return { success: false, error: '노트를 찾을 수 없습니다' }
    }

    // 노트 내용 확인
    if (!note.content || note.content.length < 50) {
      return { success: false, error: '요약을 생성하려면 최소 50자 이상의 내용이 필요합니다' }
    }

    // 요약 생성
    const result = await generateNoteSummary(note.content, {
      style: 'bullet',
      maxLength: 300,
      language: 'ko'
    })

    // 요약 품질 검증
    const quality = validateSummaryQuality(result.summary, note.content)
    if (!quality.isValid) {
      console.warn('Summary quality issues:', quality.issues)
    }

    // 기존 요약이 있는지 확인
    const existingSummary = await getSummaryByNoteId(noteId)
    
    if (existingSummary) {
      // 기존 요약 업데이트
      await updateSummary(noteId, result.summary, result.model)
    } else {
      // 새 요약 생성
      await createSummary({
        noteId,
        content: result.summary,
        model: result.model
      })
    }

    // 페이지 재검증
    revalidatePath('/notes')
    revalidatePath(`/notes/${noteId}`)

    return { 
      success: true, 
      summary: result.summary 
    }
  } catch (error) {
    console.error('Summary generation failed:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : '요약 생성에 실패했습니다' 
    }
  }
}

/**
 * 요약 재생성
 */
export async function regenerateSummaryAction(noteId: string): Promise<{
  success: boolean
  summary?: string
  error?: string
}> {
  try {
    // 노트 존재 확인
    const note = await getNoteById(noteId)
    if (!note) {
      return { success: false, error: '노트를 찾을 수 없습니다' }
    }

    // 요약 재생성
    const result = await generateNoteSummary(note.content, {
      style: 'bullet',
      maxLength: 300,
      language: 'ko',
      temperature: 0.7 // 재생성을 위해 약간 높은 온도 사용
    })

    // 요약 업데이트
    await updateSummary(noteId, result.summary, result.model)

    // 페이지 재검증
    revalidatePath('/notes')
    revalidatePath(`/notes/${noteId}`)

    return { 
      success: true, 
      summary: result.summary 
    }
  } catch (error) {
    console.error('Summary regeneration failed:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : '요약 재생성에 실패했습니다' 
    }
  }
}

/**
 * 요약 삭제
 */
export async function deleteSummaryAction(noteId: string): Promise<{
  success: boolean
  error?: string
}> {
  try {
    await deleteSummary(noteId)

    // 페이지 재검증
    revalidatePath('/notes')
    revalidatePath(`/notes/${noteId}`)

    return { success: true }
  } catch (error) {
    console.error('Summary deletion failed:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : '요약 삭제에 실패했습니다' 
    }
  }
}

/**
 * 비동기 요약 생성 (백그라운드 처리)
 */
export async function generateSummaryAsync(noteId: string, content: string): Promise<void> {
  try {
    // 최소 길이 체크
    if (content.length < 50) {
      return
    }

    // 요약 생성
    const result = await generateNoteSummary(content, {
      style: 'bullet',
      maxLength: 300,
      language: 'ko'
    })

    // 요약 저장
    const existingSummary = await getSummaryByNoteId(noteId)
    
    if (existingSummary) {
      await updateSummary(noteId, result.summary, result.model)
    } else {
      await createSummary({
        noteId,
        content: result.summary,
        model: result.model
      })
    }

    // 페이지 재검증
    revalidatePath('/notes')
    revalidatePath(`/notes/${noteId}`)

  } catch (error) {
    console.error('Async summary generation failed:', error)
    // 비동기 처리이므로 에러를 로깅만 하고 사용자에게는 알리지 않음
  }
}

