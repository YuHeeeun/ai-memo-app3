'use client'

import { useState, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { AutoResizeTextarea } from './auto-resize-textarea'
import { SaveStatus } from './save-status'
import { BackButton } from '@/components/ui/back-button'
import { DeleteNoteButton } from './delete-note-button'
import { Button } from '@/components/ui/button'
import { Eye, Edit3 } from 'lucide-react'
import { useAutoSave } from '@/lib/notes/hooks'
import { MarkdownRenderer } from './markdown-renderer'
import { MarkdownToolbar } from './markdown-toolbar'
import { cn } from '@/lib/utils'
import type { Note } from '@/lib/db/schema'

interface NoteEditorProps {
    note: Note
    className?: string
}

export function NoteEditor({ note, className }: NoteEditorProps) {
    const [isEditingTitle, setIsEditingTitle] = useState(false)
    const [isPreviewMode, setIsPreviewMode] = useState(false)
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const {
        title,
        content,
        saveStatus,
        lastSavedAt,
        hasChanges,
        handleTitleChange,
        handleContentChange,
        saveImmediately
    } = useAutoSave({
        noteId: note.id,
        initialTitle: note.title,
        initialContent: note.content || ''
    })

    const handleTitleClick = () => {
        setIsEditingTitle(true)
    }

    const handleTitleBlur = () => {
        setIsEditingTitle(false)
    }

    const handleTitleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            setIsEditingTitle(false)
        } else if (e.key === 'Escape') {
            setIsEditingTitle(false)
        }
    }

    // 툴바 기능 함수들
    const insertText = (text: string, cursorOffset = 0) => {
        if (!textareaRef.current) return

        const textarea = textareaRef.current
        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const selectedText = content.substring(start, end)
        
        const newText = content.substring(0, start) + text + content.substring(end)
        const newCursorPos = start + text.length + cursorOffset
        
        handleContentChange(newText)
        
        // 커서 위치 설정
        setTimeout(() => {
            textarea.focus()
            textarea.setSelectionRange(newCursorPos, newCursorPos)
        }, 0)
    }

    const formatText = (before: string, after: string) => {
        if (!textareaRef.current) return

        const textarea = textareaRef.current
        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const selectedText = content.substring(start, end)
        
        const newText = content.substring(0, start) + before + selectedText + after + content.substring(end)
        const newCursorPos = start + before.length + selectedText.length + after.length
        
        handleContentChange(newText)
        
        // 커서 위치 설정
        setTimeout(() => {
            textarea.focus()
            if (selectedText) {
                textarea.setSelectionRange(start + before.length, start + before.length + selectedText.length)
            } else {
                textarea.setSelectionRange(start + before.length, start + before.length)
            }
        }, 0)
    }

    // 실행 취소/다시 실행 (간단한 구현)
    const handleUndo = () => {
        // 실제 구현에서는 더 복잡한 히스토리 관리가 필요
        console.log('실행 취소')
    }

    const handleRedo = () => {
        // 실제 구현에서는 더 복잡한 히스토리 관리가 필요
        console.log('다시 실행')
    }

    // 키보드 단축키 처리
    const handleKeyDown = (e: React.KeyboardEvent) => {
        // Ctrl/Cmd + B: 굵게
        if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
            e.preventDefault()
            formatText('**', '**')
        }
        // Ctrl/Cmd + I: 기울임
        else if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
            e.preventDefault()
            formatText('*', '*')
        }
        // Ctrl/Cmd + K: 링크
        else if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault()
            const url = prompt('링크 URL을 입력하세요:')
            if (url) {
                const text = prompt('링크 텍스트를 입력하세요 (선택사항):') || url
                insertText(`[${text}](${url})`)
            }
        }
        // Ctrl/Cmd + S: 저장
        else if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault()
            saveImmediately()
        }
    }

    return (
        <div
            className={cn(
                'min-h-screen bg-gray-50 dark:bg-gray-900',
                className
            )}
        >
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* 헤더 영역 */}
                <div className="flex items-center justify-between mb-6">
                    <BackButton />
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsPreviewMode(!isPreviewMode)}
                            className="flex items-center gap-2"
                        >
                            {isPreviewMode ? (
                                <>
                                    <Edit3 className="w-4 h-4" />
                                    편집
                                </>
                            ) : (
                                <>
                                    <Eye className="w-4 h-4" />
                                    미리보기
                                </>
                            )}
                        </Button>
                        <DeleteNoteButton
                            noteId={note.id}
                            noteTitle={note.title}
                            variant="outline"
                            size="sm"
                            redirectAfterDelete={true}
                        />
                        <SaveStatus
                            status={saveStatus}
                            lastSavedAt={lastSavedAt}
                            onRetry={saveImmediately}
                        />
                    </div>
                </div>

                {/* 편집 영역 */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                    {/* 툴바 */}
                    {!isPreviewMode && (
                        <MarkdownToolbar
                            onInsert={insertText}
                            onFormat={formatText}
                            onUndo={handleUndo}
                            onRedo={handleRedo}
                            disabled={saveStatus === 'saving'}
                        />
                    )}

                    {/* 제목 영역 */}
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        {isPreviewMode ? (
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                {title || '제목 없음'}
                            </h1>
                        ) : isEditingTitle ? (
                            <Input
                                value={title}
                                onChange={e =>
                                    handleTitleChange(e.target.value)
                                }
                                onBlur={handleTitleBlur}
                                onKeyDown={handleTitleKeyDown}
                                className="text-2xl font-bold border-none p-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
                                placeholder="제목을 입력하세요"
                                autoFocus
                            />
                        ) : (
                            <h1
                                onClick={handleTitleClick}
                                className="text-2xl font-bold cursor-text p-2 -m-2 rounded hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                                role="button"
                                tabIndex={0}
                                onKeyDown={e => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        setIsEditingTitle(true)
                                    }
                                }}
                            >
                                {title || '제목을 클릭하여 편집하세요'}
                            </h1>
                        )}
                    </div>

                    {/* 내용 영역 */}
                    <div className="p-6">
                        {isPreviewMode ? (
                            <div className="min-h-[400px]">
                                {content ? (
                                    <MarkdownRenderer content={content} />
                                ) : (
                                    <p className="text-gray-500 italic">내용이 없습니다.</p>
                                )}
                            </div>
                        ) : (
                            <AutoResizeTextarea
                                ref={textareaRef}
                                value={content}
                                onChange={handleContentChange}
                                onKeyDown={handleKeyDown}
                                placeholder="내용을 입력하세요..."
                                className="border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 text-base leading-relaxed"
                                minRows={10}
                                maxRows={50}
                            />
                        )}
                    </div>
                </div>

                {/* 키보드 단축키 안내 */}
                {!isPreviewMode && (
                    <div className="mt-6 text-sm text-muted-foreground text-center space-y-2">
                        <div className="flex flex-wrap justify-center gap-4">
                            <div className="flex items-center gap-1">
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                                    {typeof window !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent)
                                        ? 'Cmd'
                                        : 'Ctrl'}
                                </kbd>
                                {' + '}
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                                    S
                                </kbd>
                                <span className="text-xs">저장</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                                    {typeof window !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent)
                                        ? 'Cmd'
                                        : 'Ctrl'}
                                </kbd>
                                {' + '}
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                                    B
                                </kbd>
                                <span className="text-xs">굵게</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                                    {typeof window !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent)
                                        ? 'Cmd'
                                        : 'Ctrl'}
                                </kbd>
                                {' + '}
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                                    I
                                </kbd>
                                <span className="text-xs">기울임</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                                    {typeof window !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent)
                                        ? 'Cmd'
                                        : 'Ctrl'}
                                </kbd>
                                {' + '}
                                <kbd className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs">
                                    K
                                </kbd>
                                <span className="text-xs">링크</span>
                            </div>
                        </div>
                        <div className="text-xs text-gray-500">
                            변경사항은 3초 후 자동 저장됩니다
                        </div>
                    </div>
                )}

                {/* 변경사항 표시 */}
                {!isPreviewMode && hasChanges && saveStatus === 'idle' && (
                    <div className="mt-4 text-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-50 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800 rounded-md text-sm">
                            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
                            저장되지 않은 변경사항이 있습니다
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
