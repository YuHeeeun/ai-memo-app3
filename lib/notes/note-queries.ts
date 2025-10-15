// lib/notes/note-queries.ts
// 노트 관련 데이터베이스 쿼리 함수들
// 노트 생성, 조회, 업데이트, 삭제 기능을 제공
// 관련 파일: lib/db/schema/notes.ts

import { db } from '@/lib/db'
import { notes } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { NewNote, Note } from '@/lib/db/schema'

/**
 * 노트 ID로 노트 조회
 */
export async function getNoteById(noteId: string): Promise<Note | null> {
  const result = await db
    .select()
    .from(notes)
    .where(eq(notes.id, noteId))
    .limit(1)

  return result[0] || null
}

/**
 * 사용자 ID로 노트 목록 조회
 */
export async function getNotesByUserId(
  userId: string, 
  limit: number = 50
): Promise<Note[]> {
  const result = await db
    .select()
    .from(notes)
    .where(eq(notes.userId, userId))
    .orderBy(desc(notes.updatedAt))
    .limit(limit)

  return result
}

/**
 * 노트 생성
 */
export async function createNote(noteData: NewNote): Promise<Note> {
  const result = await db
    .insert(notes)
    .values(noteData)
    .returning()

  return result[0]
}

/**
 * 노트 업데이트
 */
export async function updateNote(
  noteId: string, 
  updates: Partial<Pick<Note, 'title' | 'content'>>
): Promise<Note> {
  const result = await db
    .update(notes)
    .set({
      ...updates,
      updatedAt: new Date()
    })
    .where(eq(notes.id, noteId))
    .returning()

  if (result.length === 0) {
    throw new Error('노트를 찾을 수 없습니다')
  }

  return result[0]
}

/**
 * 노트 삭제
 */
export async function deleteNote(noteId: string): Promise<void> {
  await db
    .delete(notes)
    .where(eq(notes.id, noteId))
}

