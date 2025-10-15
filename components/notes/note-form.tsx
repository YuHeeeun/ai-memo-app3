'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createNote } from '@/lib/notes/actions'
import { Loader2, Save, X } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function NoteForm() {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const titleInputRef = useRef<HTMLInputElement>(null)
    const router = useRouter()

    // 컴포넌트 마운트 시 제목 필드에 자동 포커스
    useEffect(() => {
        if (titleInputRef.current) {
            titleInputRef.current.focus()
        }
    }, [])

    async function handleSubmit(formData: FormData) {
        console.log('폼 제출 시작')
        setIsSubmitting(true)
        setError(null)

        // 클라이언트 사이드 유효성 검사
        const title = formData.get('title') as string
        const content = formData.get('content') as string

        if (!title?.trim() && !content?.trim()) {
            setError('제목 또는 내용 중 하나는 입력해주세요.')
            setIsSubmitting(false)
            return
        }

        if (title && title.length > 200) {
            setError('제목은 200자 이내로 입력해주세요.')
            setIsSubmitting(false)
            return
        }

        if (content && content.length > 50000) {
            setError('내용은 50,000자 이내로 입력해주세요.')
            setIsSubmitting(false)
            return
        }

        try {
            console.log('createNote 호출 전')
            await createNote(formData)
            console.log('createNote 호출 완료')
            setSuccess(true)
            
            // 성공 메시지를 잠시 보여준 후 리다이렉트
            setTimeout(() => {
                // createNote에서 redirect가 처리되므로 여기서는 추가 작업 불필요
            }, 1000)
        } catch (err) {
            console.error('노트 생성 오류:', err)
            
            // 더 구체적인 에러 메시지 제공
            let errorMessage = '알 수 없는 오류가 발생했습니다.'
            
            if (err instanceof Error) {
                if (err.message.includes('로그인이 필요합니다')) {
                    errorMessage = '로그인이 필요합니다. 로그인 후 다시 시도해주세요.'
                } else if (err.message.includes('네트워크')) {
                    errorMessage = '네트워크 연결을 확인해주세요.'
                } else if (err.message.includes('검증')) {
                    errorMessage = '입력한 정보를 확인해주세요.'
                } else if (err.message.includes('데이터베이스')) {
                    errorMessage = '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
                } else {
                    errorMessage = err.message
                }
            }
            
            setError(errorMessage)
            setIsSubmitting(false)
        }
    }

    function handleCancel() {
        router.back()
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold">새 노트 작성</CardTitle>
                </CardHeader>
                <CardContent>
                    <form action={handleSubmit} className="space-y-6" onSubmit={(e) => {
                        if (isSubmitting || success) {
                            e.preventDefault()
                            return false
                        }
                    }}>
                        {/* 제목 입력 */}
                        <div className="space-y-2">
                            <Label htmlFor="title" className="text-sm font-medium">
                                제목
                            </Label>
                            <Input
                                ref={titleInputRef}
                                id="title"
                                name="title"
                                placeholder="노트 제목을 입력하세요"
                                disabled={isSubmitting || success}
                                className="text-lg"
                                maxLength={200}
                                required
                            />
                            <p className="text-xs text-gray-500">
                                제목이 비어있으면 &quot;제목 없음&quot;으로 저장됩니다.
                            </p>
                        </div>

                        {/* 본문 입력 */}
                        <div className="space-y-2">
                            <Label htmlFor="content" className="text-sm font-medium">
                                내용
                            </Label>
                            <Textarea
                                id="content"
                                name="content"
                                placeholder="노트 내용을 입력하세요..."
                                disabled={isSubmitting || success}
                                className="min-h-[400px] resize-y"
                                maxLength={50000}
                            />
                            <p className="text-xs text-gray-500">
                                최대 50,000자까지 입력 가능합니다.
                            </p>
                        </div>

                        {/* 성공 메시지 */}
                        {success && (
                            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                    <p className="text-sm text-green-600 font-medium">
                                        노트가 성공적으로 저장되었습니다! 메인 페이지로 이동합니다...
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* 에러 메시지 */}
                        {error && (
                            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                                <p className="text-sm text-red-600">{error}</p>
                            </div>
                        )}

                        {/* 버튼 영역 */}
                        <div className="flex gap-3 pt-4">
                            <Button
                                type="submit"
                                disabled={isSubmitting || success}
                                className="min-w-[120px]"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        저장 중...
                                    </>
                                ) : success ? (
                                    <>
                                        <Save className="w-4 h-4 mr-2" />
                                        저장 완료
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4 mr-2" />
                                        저장하기
                                    </>
                                )}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleCancel}
                                disabled={isSubmitting || success}
                            >
                                <X className="w-4 h-4 mr-2" />
                                취소
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
