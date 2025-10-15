// components/notes/success-toast.tsx
// 노트 생성 성공 토스트 메시지 컴포넌트
// 이 파일이 존재하는 이유: 노트 생성 후 메인 페이지에서 성공 피드백을 제공하기 위함
// 관련 파일: lib/notes/actions.ts, app/page.tsx

'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { CheckCircle, FileText } from 'lucide-react'

export function SuccessToast() {
    const searchParams = useSearchParams()
    const created = searchParams.get('created')

    useEffect(() => {
        if (created === 'true') {
            toast.success('메모가 성공적으로 저장되었습니다!', {
                description: '새로 작성한 메모가 목록에 추가되었습니다.',
                icon: <CheckCircle className="w-4 h-4" />,
                duration: 4000,
                action: {
                    label: '메모 보기',
                    onClick: () => {
                        // 첫 번째 노트로 스크롤
                        const firstNote = document.querySelector('[data-note-card]')
                        if (firstNote) {
                            firstNote.scrollIntoView({ 
                                behavior: 'smooth', 
                                block: 'center' 
                            })
                        }
                    }
                }
            })

            // URL에서 파라미터 제거 (브라우저 히스토리 정리)
            const url = new URL(window.location.href)
            url.searchParams.delete('created')
            window.history.replaceState({}, '', url.toString())
        }
    }, [created])

    return null
}
