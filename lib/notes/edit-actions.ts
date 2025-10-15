// lib/notes/edit-actions.ts
// 요약과 태그 편집을 위한 서버 액션들
// AI 생성 결과를 수동으로 편집할 수 있는 기능 제공
// 관련 파일: lib/db/schema/summaries.ts, lib/db/schema/note-tags.ts, lib/db/schema/edit-history.ts

'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { db } from '@/lib/db/connection'
import { summaries, noteTags, editHistory, notes } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { z } from 'zod'

// 요약 편집 스키마
const editSummarySchema = z.object({
  content: z.string().min(1, '요약 내용은 필수입니다').max(2000, '요약은 2000자 이내로 입력해주세요')
})

// 태그 편집 스키마
const editTagsSchema = z.object({
  tags: z.array(z.string().min(1).max(50)).max(10, '태그는 최대 10개까지 추가할 수 있습니다')
})

export async function editSummary(noteId: string, content: string) {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      throw new Error('인증이 필요합니다')
    }

    // 데이터 검증
    const validatedData = editSummarySchema.parse({ content })

    // 노트 소유권 확인
    const [note] = await db
      .select()
      .from(notes)
      .where(eq(notes.id, noteId))
      .limit(1)

    if (!note || note.userId !== user.id) {
      throw new Error('편집 권한이 없습니다')
    }

    // 기존 요약 백업 (편집 이력 저장)
    const [existingSummary] = await db
      .select()
      .from(summaries)
      .where(eq(summaries.noteId, noteId))
      .limit(1)

    if (existingSummary) {
      await db.insert(editHistory).values({
        noteId,
        type: 'summary',
        content: existingSummary.content,
        isManualEdit: false,
        editedBy: user.id
      })
    }

    // 요약 업데이트 또는 생성
    if (existingSummary) {
      await db
        .update(summaries)
        .set({
          content: validatedData.content,
          isManualEdit: true,
          lastEditedBy: user.id,
          lastEditedAt: new Date(),
          updatedAt: new Date()
        })
        .where(eq(summaries.id, existingSummary.id))
    } else {
      await db.insert(summaries).values({
        noteId,
        content: validatedData.content,
        isManualEdit: true,
        lastEditedBy: user.id,
        lastEditedAt: new Date()
      })
    }

    // 편집 이력 저장
    await db.insert(editHistory).values({
      noteId,
      type: 'summary',
      content: validatedData.content,
      isManualEdit: true,
      editedBy: user.id
    })

    // 캐시 무효화
    revalidatePath(`/notes/${noteId}`)
    revalidatePath('/notes')

    return { success: true }
  } catch (error) {
    console.error('요약 편집 실패:', error)
    
    if (error instanceof z.ZodError) {
      throw new Error(`입력 데이터 검증 실패: ${error.issues.map(e => e.message).join(', ')}`)
    }
    
    if (error instanceof Error) {
      throw new Error(`요약 편집 실패: ${error.message}`)
    }
    
    throw new Error('요약 편집에 실패했습니다. 다시 시도해주세요.')
  }
}

export async function editTags(noteId: string, tags: string[]) {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      throw new Error('인증이 필요합니다')
    }

    // 데이터 검증
    const validatedData = editTagsSchema.parse({ tags })

    // 노트 소유권 확인
    const [note] = await db
      .select()
      .from(notes)
      .where(eq(notes.id, noteId))
      .limit(1)

    if (!note || note.userId !== user.id) {
      throw new Error('편집 권한이 없습니다')
    }

    // 기존 태그 백업 (편집 이력 저장)
    const existingTags = await db
      .select()
      .from(noteTags)
      .where(eq(noteTags.noteId, noteId))

    if (existingTags.length > 0) {
      await db.insert(editHistory).values({
        noteId,
        type: 'tags',
        content: JSON.stringify(existingTags.map(t => t.tag)),
        isManualEdit: false,
        editedBy: user.id
      })
    }

    // 기존 태그 삭제
    await db
      .delete(noteTags)
      .where(eq(noteTags.noteId, noteId))

    // 새 태그 추가
    if (validatedData.tags.length > 0) {
      await db.insert(noteTags).values(
        validatedData.tags.map(tag => ({
          noteId,
          tag,
          isManualEdit: true,
          lastEditedBy: user.id,
          lastEditedAt: new Date()
        }))
      )
    }

    // 편집 이력 저장
    await db.insert(editHistory).values({
      noteId,
      type: 'tags',
      content: JSON.stringify(validatedData.tags),
      isManualEdit: true,
      editedBy: user.id
    })

    // 캐시 무효화
    revalidatePath(`/notes/${noteId}`)
    revalidatePath('/notes')

    return { success: true }
  } catch (error) {
    console.error('태그 편집 실패:', error)
    
    if (error instanceof z.ZodError) {
      throw new Error(`입력 데이터 검증 실패: ${error.issues.map(e => e.message).join(', ')}`)
    }
    
    if (error instanceof Error) {
      throw new Error(`태그 편집 실패: ${error.message}`)
    }
    
    throw new Error('태그 편집에 실패했습니다. 다시 시도해주세요.')
  }
}

export async function getEditHistory(noteId: string, type?: 'summary' | 'tags') {
  try {
    // 사용자 인증 확인
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      throw new Error('인증이 필요합니다')
    }

    // 노트 소유권 확인
    const [note] = await db
      .select()
      .from(notes)
      .where(eq(notes.id, noteId))
      .limit(1)

    if (!note || note.userId !== user.id) {
      throw new Error('조회 권한이 없습니다')
    }

    // 편집 이력 조회
    const baseCondition = eq(editHistory.noteId, noteId)
    const whereCondition = type
      ? and(baseCondition, eq(editHistory.type, type))
      : baseCondition

    const query = db
      .select()
      .from(editHistory)
      .where(whereCondition)
      .orderBy(editHistory.createdAt)

    return await query
  } catch (error) {
    console.error('편집 이력 조회 실패:', error)
    return []
  }
}
