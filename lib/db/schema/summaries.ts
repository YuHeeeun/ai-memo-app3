// lib/db/schema/summaries.ts
// AI 요약 테이블 스키마 정의
// 노트의 AI 생성 요약을 저장하는 테이블
// Drizzle ORM을 사용한 타입 안전한 스키마 정의
// 관련 파일: lib/db/schema/notes.ts, lib/ai/gemini-client.ts

import { pgTable, uuid, text, varchar, boolean, timestamp } from 'drizzle-orm/pg-core';
import { notes } from './notes';

export const summaries = pgTable('summaries', {
  id: uuid('id').primaryKey().defaultRandom(),
  noteId: uuid('note_id').notNull().references(() => notes.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  model: varchar('model', { length: 50 }).notNull().default('gemini-2.0-flash-001'),
  isManualEdit: boolean('is_manual_edit').default(false),
  lastEditedBy: uuid('last_edited_by'),
  lastEditedAt: timestamp('last_edited_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow()
});

// 타입 정의
export type Summary = {
  id: string;
  noteId: string;
  content: string;
  model: string;
  isManualEdit: boolean | null;
  lastEditedBy: string | null;
  lastEditedAt: Date | null;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type NewSummary = {
  id?: string;
  noteId: string;
  content: string;
  model?: string;
  isManualEdit?: boolean;
  lastEditedBy?: string;
  lastEditedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
};