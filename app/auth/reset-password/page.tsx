import { Suspense } from 'react'
import ResetPasswordClient from './client'

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">로딩 중...</div>}>
            <ResetPasswordClient />
        </Suspense>
    )
}
