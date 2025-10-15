import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { LogoutDialog } from '@/components/auth/logout-dialog'
import { PenTool, Search, Tag, Download, TestTube, Clock, FileText } from 'lucide-react'
import Link from 'next/link'
import { getUserNotesPaginated, type NoteWithSummary } from '@/lib/notes/queries'
import { formatDistanceToNow } from 'date-fns'
import { ko } from 'date-fns/locale'
import { SuccessToast } from '@/components/notes/success-toast'

export default async function HomePage() {
    // 로그인 확인 - getUser()를 사용하여 서버에서 인증 확인
    const supabase = await createClient()
    const {
        data: { user },
        error
    } = await supabase.auth.getUser()

    if (error || !user) {
        redirect('/signin')
    }

    // 최근 노트 목록 가져오기 (최대 6개)
    let recentNotes: NoteWithSummary[] = []
    let totalCount = 0
    let hasError = false

    try {
        const result = await getUserNotesPaginated({
            page: 1,
            limit: 6,
            sort: 'newest'
        })
        recentNotes = result.notes
        totalCount = result.totalCount
    } catch (error) {
        console.error('노트 목록 조회 실패:', error)
        hasError = true
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <SuccessToast />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* 헤더 */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">
                                AI 메모장
                            </h1>
                            <p className="text-gray-600 mt-1">
                                안녕하세요, {user.email}님! 👋
                            </p>
                        </div>
                        <LogoutDialog />
                    </div>
                </div>

                {/* 환영 메시지 */}
                <Card className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                    <CardHeader>
                        <CardTitle className="text-blue-900">
                            {totalCount === 0 
                                ? '대시보드에 오신 것을 환영합니다!'
                                : `안녕하세요! ${totalCount}개의 메모가 있습니다`
                            }
                        </CardTitle>
                        <CardDescription className="text-blue-700">
                            {totalCount === 0 
                                ? 'AI의 도움을 받아 똑똑하게 메모를 관리해보세요.'
                                : 'AI가 자동으로 요약하고 태그를 생성해드립니다.'
                            }
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center space-x-4">
                            <Link href="/notes/new">
                                <Button className="bg-blue-600 hover:bg-blue-700">
                                    {totalCount === 0 ? '첫 메모 작성하기' : '새 메모 작성하기'}
                                </Button>
                            </Link>
                            {totalCount > 0 && (
                                <Link href="/notes">
                                    <Button variant="outline">
                                        모든 메모 보기
                                    </Button>
                                </Link>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* 기능 카드들 */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                    <Card className="hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                                <PenTool className="w-6 h-6 text-green-600" />
                            </div>
                            <CardTitle className="text-lg">메모 작성</CardTitle>
                            <CardDescription>
                                텍스트 및 음성으로 메모를 작성하세요
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Card className="hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                                <Tag className="w-6 h-6 text-purple-600" />
                            </div>
                            <CardTitle className="text-lg">AI 태깅</CardTitle>
                            <CardDescription>
                                AI가 자동으로 태그를 생성합니다
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Card className="hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-4">
                            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-3">
                                <Search className="w-6 h-6 text-orange-600" />
                            </div>
                            <CardTitle className="text-lg">
                                스마트 검색
                            </CardTitle>
                            <CardDescription>
                                강력한 검색과 필터링 기능
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Card className="hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
                                <Download className="w-6 h-6 text-blue-600" />
                            </div>
                            <CardTitle className="text-lg">
                                데이터 내보내기
                            </CardTitle>
                            <CardDescription>
                                메모를 다양한 형식으로 내보내기
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    <Card className="hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-4">
                            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-3">
                                <TestTube className="w-6 h-6 text-red-600" />
                            </div>
                            <CardTitle className="text-lg">
                                AI 테스트
                            </CardTitle>
                            <CardDescription>
                                Gemini API 기능 테스트
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="pt-0">
                            <Link href="/test-ai">
                                <Button variant="outline" size="sm" className="w-full">
                                    테스트 페이지
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                </div>

                {/* 최근 메모 */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>최근 메모</CardTitle>
                                <CardDescription>
                                    {totalCount > 0 
                                        ? `총 ${totalCount}개의 메모 중 최근 ${recentNotes.length}개`
                                        : '아직 작성된 메모가 없습니다'
                                    }
                                </CardDescription>
                            </div>
                            {totalCount > 0 && (
                                <Link href="/notes">
                                    <Button variant="outline" size="sm">
                                        전체 보기
                                    </Button>
                                </Link>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent>
                        {hasError ? (
                            <div className="text-center py-12">
                                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <FileText className="w-10 h-10 text-red-400" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                                    메모를 불러올 수 없습니다
                                </h3>
                                <p className="text-gray-500 mb-8 max-w-md mx-auto leading-relaxed">
                                    잠시 후 다시 시도해주세요. 문제가 지속되면 새로고침해보세요.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                    <Button 
                                        size="lg" 
                                        className="w-full sm:w-auto"
                                        onClick={() => window.location.reload()}
                                    >
                                        새로고침
                                    </Button>
                                    <Link href="/notes/new">
                                        <Button variant="outline" size="lg" className="w-full sm:w-auto">
                                            <PenTool className="w-4 h-4 mr-2" />
                                            새 메모 작성
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        ) : totalCount === 0 ? (
                            <div className="text-center py-12">
                                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <PenTool className="w-10 h-10 text-gray-400" />
                                </div>
                                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                                    첫 번째 메모를 작성해보세요
                                </h3>
                                <p className="text-gray-500 mb-8 max-w-md mx-auto leading-relaxed">
                                    AI가 자동으로 요약하고 태그를 생성해드립니다. 
                                    지금 바로 시작해보세요!
                                </p>
                                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                    <Link href="/notes/new">
                                        <Button size="lg" className="w-full sm:w-auto">
                                            <PenTool className="w-4 h-4 mr-2" />
                                            메모 작성하기
                                        </Button>
                                    </Link>
                                    <Link href="/test-ai">
                                        <Button variant="outline" size="lg" className="w-full sm:w-auto">
                                            <TestTube className="w-4 h-4 mr-2" />
                                            AI 기능 테스트
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {recentNotes.map((note, index) => (
                                    <Link
                                        key={note.id}
                                        href={`/notes/${note.id}`}
                                        className="block border border-gray-200 rounded-lg p-4 hover:bg-gray-50 hover:border-gray-300 hover:shadow-md transition-all duration-200 group animate-in fade-in-0 slide-in-from-bottom-2"
                                        data-note-card={index === 0 ? 'true' : undefined}
                                        style={{ animationDelay: `${index * 100}ms` }}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-lg font-medium text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                                                    {note.title}
                                                </h3>
                                                {/* AI 요약이 있으면 요약 표시, 없으면 내용 미리보기 */}
                                                {note.summary ? (
                                                    <div className="mt-2">
                                                        <div className="flex items-center space-x-1 mb-1">
                                                            <Tag className="w-3 h-3 text-blue-500" />
                                                            <span className="text-xs text-blue-600 font-medium">AI 요약</span>
                                                        </div>
                                                        <p className="text-gray-600 text-sm line-clamp-2 leading-relaxed">
                                                            {note.summary.length > 120 
                                                                ? `${note.summary.substring(0, 120)}...`
                                                                : note.summary
                                                            }
                                                        </p>
                                                    </div>
                                                ) : note.content && (
                                                    <p className="text-gray-600 text-sm mt-2 line-clamp-2 leading-relaxed">
                                                        {note.content.length > 150 
                                                            ? `${note.content.substring(0, 150)}...`
                                                            : note.content
                                                        }
                                                    </p>
                                                )}
                                                <div className="flex items-center justify-between mt-3">
                                                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                                                        <div className="flex items-center space-x-1">
                                                            <Clock className="w-3 h-3" />
                                                            <span>
                                                                {formatDistanceToNow(note.updatedAt, { 
                                                                    addSuffix: true, 
                                                                    locale: ko 
                                                                })}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center space-x-1">
                                                            <FileText className="w-3 h-3" />
                                                            <span>{note.content?.length || 0}자</span>
                                                        </div>
                                                    </div>
                                                    {note.hasSummary && (
                                                        <div className="flex items-center space-x-1 text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                                                            <Tag className="w-3 h-3" />
                                                            <span className="text-xs font-medium">AI 처리됨</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                                
                                {totalCount > 6 && (
                                    <div className="text-center pt-4">
                                        <Link href="/notes">
                                            <Button variant="outline">
                                                더 많은 메모 보기 ({totalCount - 6}개 더)
                                            </Button>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

export const metadata = {
    title: 'AI 메모장 - 똑똑한 메모 관리',
    description: 'AI의 도움을 받아 효율적으로 메모를 관리하세요'
}
