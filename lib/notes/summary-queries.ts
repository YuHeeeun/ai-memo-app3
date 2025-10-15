// lib/notes/summary-queries.ts
// 요약 관련 데이터베이스 쿼리 함수들
// 요약 생성, 조회, 업데이트, 삭제 기능을 제공
// 관련 파일: lib/db/schema/summaries.ts, lib/ai/summarization.ts

import { db } from '@/lib/db'
import { summaries, notes } from '@/lib/db/schema'
import { eq, and, desc, isNull, isNotNull } from 'drizzle-orm'
import { NewSummary, Summary } from '@/lib/db/schema/summaries'

/**
 * 노트 ID로 요약 조회
 */
export async function getSummaryByNoteId(noteId: string): Promise<Summary | null> {
  const result = await db
    .select()
    .from(summaries)
    .where(eq(summaries.noteId, noteId))
    .limit(1)

  return result[0] || null
}

/**
 * 요약 생성
 */
export async function createSummary(summaryData: NewSummary): Promise<Summary> {
  const result = await db
    .insert(summaries)
    .values(summaryData)
    .returning()

  return result[0]
}

/**
 * 요약 업데이트
 */
export async function updateSummary(
  noteId: string, 
  content: string, 
  model: string = 'gemini-2.0-flash-001'
): Promise<Summary> {
  const result = await db
    .update(summaries)
    .set({
      content,
      model,
      updatedAt: new Date()
    })
    .where(eq(summaries.noteId, noteId))
    .returning()

  if (result.length === 0) {
    throw new Error('요약을 찾을 수 없습니다')
  }

  return result[0]
}

/**
 * 요약 삭제
 */
export async function deleteSummary(noteId: string): Promise<void> {
  await db
    .delete(summaries)
    .where(eq(summaries.noteId, noteId))
}

/**
 * 사용자의 모든 요약 조회 (최신순)
 */
export async function getSummariesByUserId(
  userId: string, 
  limit: number = 50
): Promise<Array<Summary & { noteTitle: string }>> {
  const result = await db
    .select({
      id: summaries.id,
      noteId: summaries.noteId,
      content: summaries.content,
      model: summaries.model,
      isManualEdit: summaries.isManualEdit,
      lastEditedBy: summaries.lastEditedBy,
      lastEditedAt: summaries.lastEditedAt,
      createdAt: summaries.createdAt,
      updatedAt: summaries.updatedAt,
      noteTitle: notes.title
    })
    .from(summaries)
    .innerJoin(notes, eq(summaries.noteId, notes.id))
    .where(eq(notes.userId, userId))
    .orderBy(desc(summaries.updatedAt))
    .limit(limit)

  return result
}

/**
 * 요약이 없는 노트들 조회
 */
export async function getNotesWithoutSummary(
  userId: string, 
  limit: number = 20
): Promise<Array<{ id: string; title: string; content: string; createdAt: Date }>> {
  const result = await db
    .select({
      id: notes.id,
      title: notes.title,
      content: notes.content,
      createdAt: notes.createdAt
    })
    .from(notes)
    .leftJoin(summaries, eq(notes.id, summaries.noteId))
    .where(
      and(
        eq(notes.userId, userId),
        isNull(summaries.id),
        isNotNull(notes.content) // content가 null이 아닌 경우만
      )
    )
    .orderBy(desc(notes.updatedAt))
    .limit(limit)

  return result as Array<{ id: string; title: string; content: string; createdAt: Date }>
}

/**
 * 요약 통계 조회
 */
export async function getSummaryStats(userId: string): Promise<{
  totalSummaries: number
  recentSummaries: number
  averageLength: number
  mostUsedModel: string
}> {
  const summariesWithNotes = await db
    .select({
      content: summaries.content,
      model: summaries.model,
      createdAt: summaries.createdAt
    })
    .from(summaries)
    .innerJoin(notes, eq(summaries.noteId, notes.id))
    .where(eq(notes.userId, userId))

  const totalSummaries = summariesWithNotes.length
  
  const recentSummaries = summariesWithNotes.filter(
    s => s.createdAt && s.createdAt > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  ).length

  const averageLength = summariesWithNotes.length > 0 
    ? Math.round(
        summariesWithNotes.reduce((sum, s) => sum + s.content.length, 0) / summariesWithNotes.length
      )
    : 0

  const modelCounts = summariesWithNotes.reduce((acc, s) => {
    acc[s.model] = (acc[s.model] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const mostUsedModel = Object.entries(modelCounts).reduce(
    (max, [model, count]) => count > (modelCounts[max] || 0) ? model : max,
    'gemini-2.0-flash-001'
  )

  return {
    totalSummaries,
    recentSummaries,
    averageLength,
    mostUsedModel
  }
}

