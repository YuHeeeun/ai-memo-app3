// app/notes/[id]/edit/page.tsx
// 노트 편집 페이지
// 기존 노트의 제목과 내용을 수정할 수 있는 페이지
// 자동 저장 기능과 실시간 상태 표시를 제공
// 관련 파일: lib/notes/note-queries.ts, components/notes/note-editor.tsx

import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getNoteById } from '@/lib/notes/note-queries'
import { NoteEditor } from '@/components/notes/note-editor'

interface EditNotePageProps {
    params: Promise<{ id: string }>
}

export default async function EditNotePage({ params }: EditNotePageProps) {
    const { id } = await params
    
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        notFound()
    }

    // 노트 조회
    const note = await getNoteById(id)
    if (!note || note.userId !== user.id) {
        notFound()
    }

    return <NoteEditor note={note} />
}

export const metadata = {
    title: '노트 편집 - AI 메모장',
    description: '노트를 편집하세요'
}
