// components/notes/markdown-renderer.tsx
// 마크다운 렌더링 컴포넌트
// 노트 내용을 마크다운으로 렌더링하고 코드 하이라이팅을 제공
// 관련 파일: app/notes/[id]/page.tsx, components/notes/note-editor.tsx

'use client'

import React from 'react'
import Markdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { cn } from '@/lib/utils'

interface MarkdownRendererProps {
    content: string
    className?: string
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
    return (
        <div className={cn('prose prose-gray max-w-none', className)}>
            <Markdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={{
                    // 코드 블록 렌더링
                    code({ node, className, children, ...props }) {
                        const match = /language-(\w+)/.exec(className || '')
                        const language = match ? match[1] : ''
                        const isInline = !node?.tagName || node.tagName !== 'pre'

                        return !isInline && language ? (
                            <SyntaxHighlighter
                                style={oneDark}
                                language={language}
                                PreTag="div"
                                className="rounded-md"
                            >
                                {String(children).replace(/\n$/, '')}
                            </SyntaxHighlighter>
                        ) : (
                            <code
                                className={cn(
                                    'bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm font-mono',
                                    className
                                )}
                                {...props}
                            >
                                {children}
                            </code>
                        )
                    },
                    
                    // 제목 스타일링
                    h1: ({ children, ...props }) => (
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4 mt-6 first:mt-0" {...props}>
                            {children}
                        </h1>
                    ),
                    h2: ({ children, ...props }) => (
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-3 mt-5" {...props}>
                            {children}
                        </h2>
                    ),
                    h3: ({ children, ...props }) => (
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2 mt-4" {...props}>
                            {children}
                        </h3>
                    ),
                    h4: ({ children, ...props }) => (
                        <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2 mt-3" {...props}>
                            {children}
                        </h4>
                    ),
                    h5: ({ children, ...props }) => (
                        <h5 className="text-base font-medium text-gray-900 dark:text-gray-100 mb-1 mt-2" {...props}>
                            {children}
                        </h5>
                    ),
                    h6: ({ children, ...props }) => (
                        <h6 className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-1 mt-2" {...props}>
                            {children}
                        </h6>
                    ),
                    
                    // 문단 스타일링
                    p: ({ children, ...props }) => (
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4" {...props}>
                            {children}
                        </p>
                    ),
                    
                    // 리스트 스타일링
                    ul: ({ children, ...props }) => (
                        <ul className="list-disc list-inside mb-4 space-y-1 text-gray-700 dark:text-gray-300" {...props}>
                            {children}
                        </ul>
                    ),
                    ol: ({ children, ...props }) => (
                        <ol className="list-decimal list-inside mb-4 space-y-1 text-gray-700 dark:text-gray-300" {...props}>
                            {children}
                        </ol>
                    ),
                    li: ({ children, ...props }) => (
                        <li className="text-gray-700 dark:text-gray-300" {...props}>
                            {children}
                        </li>
                    ),
                    
                    // 링크 스타일링
                    a: ({ children, href, ...props }) => (
                        <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline"
                            {...props}
                        >
                            {children}
                        </a>
                    ),
                    
                    // 인용문 스타일링
                    blockquote: ({ children, ...props }) => (
                        <blockquote className="border-l-4 border-gray-300 dark:border-gray-600 pl-4 italic text-gray-600 dark:text-gray-400 mb-4" {...props}>
                            {children}
                        </blockquote>
                    ),
                    
                    // 테이블 스타일링
                    table: ({ children, ...props }) => (
                        <div className="overflow-x-auto mb-4">
                            <table className="min-w-full border border-gray-200 dark:border-gray-700 rounded-lg" {...props}>
                                {children}
                            </table>
                        </div>
                    ),
                    thead: ({ children, ...props }) => (
                        <thead className="bg-gray-50 dark:bg-gray-800" {...props}>
                            {children}
                        </thead>
                    ),
                    tbody: ({ children, ...props }) => (
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700" {...props}>
                            {children}
                        </tbody>
                    ),
                    tr: ({ children, ...props }) => (
                        <tr className="hover:bg-gray-50 dark:hover:bg-gray-800" {...props}>
                            {children}
                        </tr>
                    ),
                    th: ({ children, ...props }) => (
                        <th className="px-4 py-2 text-left text-sm font-medium text-gray-900 dark:text-gray-100" {...props}>
                            {children}
                        </th>
                    ),
                    td: ({ children, ...props }) => (
                        <td className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300" {...props}>
                            {children}
                        </td>
                    ),
                    
                    // 구분선 스타일링
                    hr: ({ ...props }) => (
                        <hr className="border-gray-200 dark:border-gray-700 my-6" {...props} />
                    ),
                    
                    // 강조 스타일링
                    strong: ({ children, ...props }) => (
                        <strong className="font-semibold text-gray-900 dark:text-gray-100" {...props}>
                            {children}
                        </strong>
                    ),
                    em: ({ children, ...props }) => (
                        <em className="italic text-gray-800 dark:text-gray-200" {...props}>
                            {children}
                        </em>
                    ),
                    
                    // 체크리스트 스타일링 (remark-gfm)
                    input: ({ type, checked, ...props }) => (
                        <input
                            type={type}
                            checked={checked}
                            disabled
                            className="mr-2"
                            {...props}
                        />
                    ),
                }}
            >
                {content}
            </Markdown>
        </div>
    )
}
