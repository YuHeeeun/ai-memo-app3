// app/notes/[id]/page.tsx
// 노트 상세 페이지
// 개별 노트의 상세 내용과 AI 요약, 태그를 표시
// 관련 파일: lib/notes/note-queries.ts, lib/ai/actions.ts, components/ai/summary-display.tsx, components/ai/tag-display.tsx

import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getNoteById } from '@/lib/notes/note-queries'
import { getSummaryAction, getTagsAction } from '@/lib/ai/actions'
import { SummaryDisplay } from '@/components/ai/summary-display'
import { TagDisplay } from '@/components/ai/tag-display'
import { NoteActions } from '@/components/notes/note-actions'
import { MarkdownRenderer } from '@/components/notes/markdown-renderer'
import { formatDistanceToNow } from 'date-fns'
import { ko } from 'date-fns/locale'
import { Calendar, User, FileText, Tag } from 'lucide-react'

interface NotePageProps {
  params: Promise<{ id: string }>
}

export default async function NotePage({ params }: NotePageProps) {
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

  // AI 데이터 조회
  const [summary, tags] = await Promise.all([
    getSummaryAction(id).catch(() => null),
    getTagsAction(id).catch(() => [])
  ])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {note.title}
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {formatDistanceToNow(note.updatedAt, { 
                      addSuffix: true, 
                      locale: ko 
                    })}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <FileText className="w-4 h-4" />
                  <span>{note.content?.length || 0}자</span>
                </div>
              </div>
            </div>
            <NoteActions noteId={id} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 메인 콘텐츠 */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">내용</h2>
              {note.content ? (
                <MarkdownRenderer content={note.content} />
              ) : (
                <p className="text-gray-500 italic">내용이 없습니다.</p>
              )}
            </div>
          </div>

          {/* 사이드바 */}
          <div className="space-y-6">
            {/* AI 요약 */}
            <SummaryDisplay 
              noteId={id}
              initialSummary={summary?.content || null}
            />

            {/* AI 태그 */}
            <TagDisplay 
              noteId={id}
              initialTags={tags}
            />

            {/* 노트 정보 */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">노트 정보</h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-2 text-sm">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">작성자</span>
                  <span className="text-gray-900">{user.email}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">생성일</span>
                  <span className="text-gray-900">
                    {note.createdAt.toLocaleDateString('ko-KR')}
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">수정일</span>
                  <span className="text-gray-900">
                    {note.updatedAt.toLocaleDateString('ko-KR')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}