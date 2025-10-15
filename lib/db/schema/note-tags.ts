// lib/db/schema/note-tags.ts
// 노트 태그 테이블 스키마 정의
// 노트의 AI 생성 태그를 저장하는 테이블
// Drizzle ORM을 사용한 타입 안전한 스키마 정의
// 관련 파일: lib/db/schema/notes.ts, lib/ai/gemini-client.ts

import { pgTable, uuid, varchar, boolean, timestamp, index, uniqueIndex } from 'drizzle-orm/pg-core';
import { notes } from './notes';

export const noteTags = pgTable('note_tags', {
  id: uuid('id').primaryKey().defaultRandom(),
  noteId: uuid('note_id').notNull().references(() => notes.id, { onDelete: 'cascade' }),
  tag: varchar('tag', { length: 50 }).notNull(),
  isManualEdit: boolean('is_manual_edit').default(false),
  lastEditedBy: uuid('last_edited_by'),
  lastEditedAt: timestamp('last_edited_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow()
}, (table) => ({
  noteIdIdx: index('idx_note_tags_note_id').on(table.noteId),
  tagIdx: index('idx_note_tags_tag').on(table.tag),
  uniqueNoteTag: uniqueIndex('idx_note_tags_unique').on(table.noteId, table.tag)
}));
