'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { db } from '@/lib/db/connection'
import { notes, insertNoteSchema } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { generateSummaryAsync } from './summary-actions'

export async function createNote(formData: FormData) {
    console.log('createNote 함수 시작')
    
    const supabase = await createClient()

    // 사용자 인증 확인
    const {
        data: { user },
        error: authError
    } = await supabase.auth.getUser()

    console.log('사용자 인증 확인:', { user: user?.id, error: authError })

    if (authError || !user) {
        console.log('인증 실패, 로그인 페이지로 리다이렉트', { authError, user })
        throw new Error('로그인이 필요합니다. 로그인 후 다시 시도해주세요.')
    }

    // 폼 데이터 추출
    const title = formData.get('title') as string
    const content = formData.get('content') as string

    console.log('폼 데이터:', { title, content: content?.substring(0, 100) + '...' })

    // 데이터 검증
    const validatedData = insertNoteSchema.parse({
        userId: user.id,
        title: title.trim() || '제목 없음',
        content: content.trim() || null
    })

    console.log('검증된 데이터:', validatedData)

    try {
        // 노트 생성
        console.log('데이터베이스에 노트 생성 시도')
        const [newNote] = await db.insert(notes).values(validatedData).returning()
        console.log('노트 생성 성공:', newNote.id)

        // AI 요약 생성 (비동기)
        if (newNote.content && newNote.content.length > 100) {
            console.log('AI 요약 생성 시작')
            generateSummaryAsync(newNote.id, newNote.content)
        }

        // 캐시 무효화
        revalidatePath('/notes')
        console.log('캐시 무효화 완료')
    } catch (error) {
        console.error('노트 생성 실패:', error)
        
        // 더 구체적인 에러 메시지 제공
        if (error instanceof z.ZodError) {
            throw new Error(`입력 데이터 검증 실패: ${error.errors.map(e => e.message).join(', ')}`)
        }
        
        if (error instanceof Error) {
            throw new Error(`노트 저장 실패: ${error.message}`)
        }
        
        throw new Error('노트 저장에 실패했습니다. 다시 시도해주세요.')
    }

    // 성공 시 노트 목록 페이지로 리다이렉트
    console.log('노트 목록 페이지로 리다이렉트')
    redirect('/notes')
}

// 노트 업데이트 스키마
const updateNoteSchema = z.object({
    title: z.string().min(1, '제목은 필수입니다').optional(),
    content: z.string().optional()
})

export type UpdateNoteInput = z.infer<typeof updateNoteSchema>

export async function updateNote(
    noteId: string,
    data: UpdateNoteInput
): Promise<{ success: boolean; error?: string }> {
    const supabase = await createClient()

    // 사용자 인증 확인
    const {
        data: { user },
        error: authError
    } = await supabase.auth.getUser()

    if (authError || !user) {
        return { success: false, error: '인증이 필요합니다' }
    }

    try {
        // 데이터 검증
        const validatedData = updateNoteSchema.parse(data)

        // 노트 소유자 확인
        const [existingNote] = await db
            .select()
            .from(notes)
            .where(eq(notes.id, noteId))
            .limit(1)

        if (!existingNote || existingNote.userId !== user.id) {
            return {
                success: false,
                error: '노트를 찾을 수 없거나 권한이 없습니다'
            }
        }

        // 업데이트할 데이터 준비
        const updateData: {
            updatedAt: Date
            title?: string
            content?: string | null
        } = {
            updatedAt: new Date()
        }

        if (validatedData.title !== undefined) {
            updateData.title = validatedData.title.trim() || '제목 없음'
        }

        if (validatedData.content !== undefined) {
            updateData.content = validatedData.content.trim() || null
        }

        // 노트 업데이트
        const [updatedNote] = await db.update(notes).set(updateData).where(eq(notes.id, noteId)).returning()

        // AI 요약 재생성 (비동기)
        if (updatedNote.content && updatedNote.content.length > 100) {
            generateSummaryAsync(updatedNote.id, updatedNote.content)
        }

        // 캐시 무효화
        revalidatePath('/notes')
        revalidatePath(`/notes/${noteId}`)

        return { success: true }
    } catch (error) {
        console.error('노트 업데이트 실패:', error)

        if (error instanceof z.ZodError) {
            return { success: false, error: '입력 데이터가 올바르지 않습니다' }
        }

        return { success: false, error: '노트 저장에 실패했습니다' }
    }
}

export async function deleteNote(noteId: string): Promise<{
    success: boolean
    error?: string
}> {
    const supabase = await createClient()

    // 사용자 인증 확인
    const {
        data: { user },
        error: authError
    } = await supabase.auth.getUser()

    if (authError || !user) {
        return { success: false, error: '인증이 필요합니다' }
    }

    try {
        // 노트 소유자 확인
        const [existingNote] = await db
            .select()
            .from(notes)
            .where(eq(notes.id, noteId))
            .limit(1)

        if (!existingNote) {
            return { success: false, error: '노트를 찾을 수 없습니다' }
        }

        if (existingNote.userId !== user.id) {
            return { success: false, error: '이 노트를 삭제할 권한이 없습니다' }
        }

        // 노트 삭제
        await db.delete(notes).where(eq(notes.id, noteId))

        // 캐시 무효화
        revalidatePath('/notes')
        revalidatePath(`/notes/${noteId}`)

        return { success: true }
    } catch (error) {
        console.error('노트 삭제 실패:', error)
        return { success: false, error: '노트 삭제에 실패했습니다' }
    }
}
