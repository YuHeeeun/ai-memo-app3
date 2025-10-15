// components/notes/markdown-toolbar.tsx
// 마크다운 편집 툴바 컴포넌트
// 텍스트 포맷팅, 삽입 기능, 링크, 이미지 등의 고급 편집 기능 제공
// 관련 파일: components/notes/note-editor.tsx

'use client'

import React, { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
    Bold,
    Italic,
    Strikethrough,
    Code,
    Link,
    Image,
    List,
    ListOrdered,
    Quote,
    Heading1,
    Heading2,
    Heading3,
    Table,
    Minus,
    Type,
    AlignLeft,
    AlignCenter,
    AlignRight,
    Undo,
    Redo,
    Palette,
    MoreHorizontal
} from 'lucide-react'

interface MarkdownToolbarProps {
    onInsert: (text: string, cursorOffset?: number) => void
    onFormat: (before: string, after: string) => void
    onUndo?: () => void
    onRedo?: () => void
    disabled?: boolean
}

export function MarkdownToolbar({ 
    onInsert, 
    onFormat, 
    onUndo, 
    onRedo, 
    disabled = false 
}: MarkdownToolbarProps) {
    const fileInputRef = useRef<HTMLInputElement>(null)

    // 텍스트 포맷팅 함수들
    const formatBold = () => onFormat('**', '**')
    const formatItalic = () => onFormat('*', '*')
    const formatStrikethrough = () => onFormat('~~', '~~')
    const formatCode = () => onFormat('`', '`')
    const formatCodeBlock = () => onInsert('\n```\n코드를 입력하세요\n```\n', -4)
    
    // 제목 함수들
    const insertHeading1 = () => onInsert('# ')
    const insertHeading2 = () => onInsert('## ')
    const insertHeading3 = () => onInsert('### ')
    
    // 리스트 함수들
    const insertBulletList = () => onInsert('\n- ')
    const insertNumberedList = () => onInsert('\n1. ')
    
    // 기타 삽입 함수들
    const insertQuote = () => onInsert('\n> ')
    const insertHorizontalRule = () => onInsert('\n---\n')
    const insertTable = () => onInsert(`
| 제목 1 | 제목 2 | 제목 3 |
|--------|--------|--------|
| 내용 1 | 내용 2 | 내용 3 |
| 내용 4 | 내용 5 | 내용 6 |
`)
    
    // 링크 삽입
    const insertLink = () => {
        const url = prompt('링크 URL을 입력하세요:')
        if (url) {
            const text = prompt('링크 텍스트를 입력하세요 (선택사항):') || url
            onInsert(`[${text}](${url})`)
        }
    }
    
    // 이미지 삽입
    const insertImage = () => {
        const url = prompt('이미지 URL을 입력하세요:')
        if (url) {
            const alt = prompt('이미지 설명을 입력하세요 (선택사항):') || ''
            onInsert(`![${alt}](${url})`)
        }
    }
    
    // 파일 업로드 (이미지)
    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file && file.type.startsWith('image/')) {
            // 실제 구현에서는 파일을 서버에 업로드하고 URL을 받아야 함
            const reader = new FileReader()
            reader.onload = (e) => {
                const url = e.target?.result as string
                const alt = prompt('이미지 설명을 입력하세요 (선택사항):') || ''
                onInsert(`![${alt}](${url})`)
            }
            reader.readAsDataURL(file)
        }
    }

    return (
        <div className="flex flex-wrap items-center gap-1 p-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            {/* 실행 취소/다시 실행 */}
            <div className="flex items-center gap-1">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onUndo}
                    disabled={disabled || !onUndo}
                    className="h-8 w-8 p-0"
                    title="실행 취소 (Ctrl+Z)"
                >
                    <Undo className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onRedo}
                    disabled={disabled || !onRedo}
                    className="h-8 w-8 p-0"
                    title="다시 실행 (Ctrl+Y)"
                >
                    <Redo className="h-4 w-4" />
                </Button>
            </div>

            <Separator orientation="vertical" className="h-6" />

            {/* 텍스트 포맷팅 */}
            <div className="flex items-center gap-1">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={formatBold}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="굵게 (Ctrl+B)"
                >
                    <Bold className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={formatItalic}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="기울임 (Ctrl+I)"
                >
                    <Italic className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={formatStrikethrough}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="취소선"
                >
                    <Strikethrough className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={formatCode}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="인라인 코드"
                >
                    <Code className="h-4 w-4" />
                </Button>
            </div>

            <Separator orientation="vertical" className="h-6" />

            {/* 제목 */}
            <div className="flex items-center gap-1">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={insertHeading1}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="제목 1"
                >
                    <Heading1 className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={insertHeading2}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="제목 2"
                >
                    <Heading2 className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={insertHeading3}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="제목 3"
                >
                    <Heading3 className="h-4 w-4" />
                </Button>
            </div>

            <Separator orientation="vertical" className="h-6" />

            {/* 리스트 */}
            <div className="flex items-center gap-1">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={insertBulletList}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="순서 없는 리스트"
                >
                    <List className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={insertNumberedList}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="순서 있는 리스트"
                >
                    <ListOrdered className="h-4 w-4" />
                </Button>
            </div>

            <Separator orientation="vertical" className="h-6" />

            {/* 삽입 기능 */}
            <div className="flex items-center gap-1">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={insertQuote}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="인용문"
                >
                    <Quote className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={insertLink}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="링크 삽입"
                >
                    <Link className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={insertImage}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="이미지 URL 삽입"
                >
                    <Image className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="이미지 업로드"
                >
                    <Palette className="h-4 w-4" />
                </Button>
            </div>

            <Separator orientation="vertical" className="h-6" />

            {/* 고급 기능 */}
            <div className="flex items-center gap-1">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={formatCodeBlock}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="코드 블록"
                >
                    <Code className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={insertTable}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="테이블 삽입"
                >
                    <Table className="h-4 w-4" />
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={insertHorizontalRule}
                    disabled={disabled}
                    className="h-8 w-8 p-0"
                    title="구분선"
                >
                    <Minus className="h-4 w-4" />
                </Button>
            </div>

            {/* 숨겨진 파일 입력 */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
            />
        </div>
    )
}
