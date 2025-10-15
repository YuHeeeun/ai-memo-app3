// lib/db/schema/edit-history.ts
// 편집 이력 테이블 스키마 정의
// 요약과 태그의 편집 이력을 추적하는 테이블
// Drizzle ORM을 사용한 타입 안전한 스키마 정의
// 관련 파일: lib/db/schema/summaries.ts, lib/db/schema/note-tags.ts

import { pgTable, uuid, text, varchar, boolean, timestamp, index } from 'drizzle-orm/pg-core';
import { notes } from './notes';

export const editHistory = pgTable('edit_history', {
  id: uuid('id').primaryKey().defaultRandom(),
  noteId: uuid('note_id').notNull().references(() => notes.id, { onDelete: 'cascade' }),
  type: varchar('type', { length: 20 }).notNull(), // 'summary' or 'tags'
  content: text('content').notNull(),
  isManualEdit: boolean('is_manual_edit').notNull().default(false),
  editedBy: uuid('edited_by').notNull(), // 사용자 ID
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow()
}, (table) => ({
  noteIdIdx: index('idx_edit_history_note_id').on(table.noteId),
  typeIdx: index('idx_edit_history_type').on(table.type),
  editedByIdx: index('idx_edit_history_edited_by').on(table.editedBy)
}));

export type EditHistory = typeof editHistory.$inferSelect;
export type NewEditHistory = typeof editHistory.$inferInsert;
