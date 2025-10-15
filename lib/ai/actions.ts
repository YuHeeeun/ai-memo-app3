// lib/ai/actions.ts
// AI 관련 서버 액션
// 요약 및 태그 생성, 재생성 등의 서버 액션 구현
// Next.js Server Actions를 사용한 안전한 AI 기능 제공
// 관련 파일: lib/ai/summarization.ts, lib/ai/tagging.ts, lib/db/schema

'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getServerUser } from '@/lib/auth/server';
import { db } from '@/lib/db/connection';
import { summaries, noteTags, notes } from '@/lib/db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { generateNoteSummary } from './summarization';
import { generateNoteTags } from './tagging';
import { convertApiError } from './errors';

// 요약 생성 액션
export async function createSummaryAction(noteId: string) {
  try {
    const user = await getServerUser();
    if (!user) {
      throw new Error('인증이 필요합니다');
    }

    // 노트 조회 및 권한 확인
    const note = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1);

    if (note.length === 0) {
      throw new Error('노트를 찾을 수 없습니다');
    }

    const noteData = note[0];
    
    // 최소 길이 체크
    if (!noteData.content || noteData.content.length < 50) {
      throw new Error('요약 생성을 위해서는 최소 50자 이상의 내용이 필요합니다');
    }

    // 기존 요약 삭제
    await db
      .delete(summaries)
      .where(eq(summaries.noteId, noteId));

    // 새 요약 생성
    const summaryContent = await generateNoteSummary(noteData.content);

    // 요약 저장
    await db.insert(summaries).values({
      noteId,
      content: summaryContent,
      model: 'gemini-2.0-flash-001'
    });

    revalidatePath(`/notes/${noteId}`);
    return { success: true, summary: summaryContent };
  } catch (error) {
    console.error('Summary creation failed:', error);
    throw convertApiError(error);
  }
}

// 태그 생성 액션
export async function createTagsAction(noteId: string) {
  try {
    const user = await getServerUser();
    if (!user) {
      throw new Error('인증이 필요합니다');
    }

    // 노트 조회 및 권한 확인
    const note = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1);

    if (note.length === 0) {
      throw new Error('노트를 찾을 수 없습니다');
    }

    const noteData = note[0];
    
    // 최소 길이 체크
    if (!noteData.content || noteData.content.length < 30) {
      throw new Error('태그 생성을 위해서는 최소 30자 이상의 내용이 필요합니다');
    }

    // 기존 태그 삭제
    await db
      .delete(noteTags)
      .where(eq(noteTags.noteId, noteId));

    // 새 태그 생성
    const tags = await generateNoteTags(noteData.content);

    // 태그 저장
    if (tags.length > 0) {
      await db.insert(noteTags).values(
        tags.map(tag => ({
          noteId,
          tag
        }))
      );
    }

    revalidatePath(`/notes/${noteId}`);
    return { success: true, tags };
  } catch (error) {
    console.error('Tags creation failed:', error);
    throw convertApiError(error);
  }
}

// 요약 재생성 액션
export async function regenerateSummaryAction(noteId: string) {
  try {
    const user = await getServerUser();
    if (!user) {
      throw new Error('인증이 필요합니다');
    }

    // 재생성 횟수 확인 (간단한 구현)
    const existingSummaries = await db
      .select()
      .from(summaries)
      .where(eq(summaries.noteId, noteId))
      .orderBy(desc(summaries.createdAt));

    if (existingSummaries.length >= 5) {
      throw new Error('재생성 횟수 제한에 도달했습니다 (최대 5회)');
    }

    // 노트 조회
    const note = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1);

    if (note.length === 0) {
      throw new Error('노트를 찾을 수 없습니다');
    }

    if (!note[0].content) {
      throw new Error('노트 내용이 없습니다');
    }

    // 새 요약 생성
    const summaryContent = await generateNoteSummary(note[0].content);

    // 요약 업데이트
    await db
      .update(summaries)
      .set({
        content: summaryContent,
        updatedAt: new Date()
      })
      .where(eq(summaries.noteId, noteId));

    revalidatePath(`/notes/${noteId}`);
    return { success: true, summary: summaryContent };
  } catch (error) {
    console.error('Summary regeneration failed:', error);
    throw convertApiError(error);
  }
}

// 태그 재생성 액션
export async function regenerateTagsAction(noteId: string) {
  try {
    const user = await getServerUser();
    if (!user) {
      throw new Error('인증이 필요합니다');
    }

    // 재생성 횟수 확인 (간단한 구현)
    const existingTags = await db
      .select()
      .from(noteTags)
      .where(eq(noteTags.noteId, noteId));

    if (existingTags.length >= 5) {
      throw new Error('재생성 횟수 제한에 도달했습니다 (최대 5회)');
    }

    // 노트 조회
    const note = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1);

    if (note.length === 0) {
      throw new Error('노트를 찾을 수 없습니다');
    }

    if (!note[0].content) {
      throw new Error('노트 내용이 없습니다');
    }

    // 기존 태그 삭제
    await db
      .delete(noteTags)
      .where(eq(noteTags.noteId, noteId));

    // 새 태그 생성
    const tags = await generateNoteTags(note[0].content);

    // 태그 저장
    if (tags.length > 0) {
      await db.insert(noteTags).values(
        tags.map(tag => ({
          noteId,
          tag
        }))
      );
    }

    revalidatePath(`/notes/${noteId}`);
    return { success: true, tags };
  } catch (error) {
    console.error('Tags regeneration failed:', error);
    throw convertApiError(error);
  }
}

// 요약 조회 액션
export async function getSummaryAction(noteId: string) {
  try {
    const user = await getServerUser();
    if (!user) {
      throw new Error('인증이 필요합니다');
    }

    // 노트 권한 확인
    const note = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1);

    if (note.length === 0) {
      throw new Error('노트를 찾을 수 없습니다');
    }

    // 요약 조회
    const summary = await db
      .select()
      .from(summaries)
      .where(eq(summaries.noteId, noteId))
      .limit(1);

    return summary[0] || null;
  } catch (error) {
    console.error('Get summary failed:', error);
    throw convertApiError(error);
  }
}

// 태그 조회 액션
export async function getTagsAction(noteId: string) {
  try {
    const user = await getServerUser();
    if (!user) {
      throw new Error('인증이 필요합니다');
    }

    // 노트 권한 확인
    const note = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1);

    if (note.length === 0) {
      throw new Error('노트를 찾을 수 없습니다');
    }

    // 태그 조회
    const tags = await db
      .select()
      .from(noteTags)
      .where(eq(noteTags.noteId, noteId))
      .orderBy(desc(noteTags.createdAt));

    return tags.map(tag => tag.tag);
  } catch (error) {
    console.error('Get tags failed:', error);
    throw convertApiError(error);
  }
}

// 요약 삭제 액션
export async function deleteSummaryAction(noteId: string) {
  try {
    const user = await getServerUser();
    if (!user) {
      throw new Error('인증이 필요합니다');
    }

    // 노트 권한 확인
    const note = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1);

    if (note.length === 0) {
      throw new Error('노트를 찾을 수 없습니다');
    }

    // 요약 삭제
    await db
      .delete(summaries)
      .where(eq(summaries.noteId, noteId));

    revalidatePath(`/notes/${noteId}`);
    return { success: true };
  } catch (error) {
    console.error('Delete summary failed:', error);
    throw convertApiError(error);
  }
}

// 태그 삭제 액션
export async function deleteTagsAction(noteId: string) {
  try {
    const user = await getServerUser();
    if (!user) {
      throw new Error('인증이 필요합니다');
    }

    // 노트 권한 확인
    const note = await db
      .select()
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id)))
      .limit(1);

    if (note.length === 0) {
      throw new Error('노트를 찾을 수 없습니다');
    }

    // 태그 삭제
    await db
      .delete(noteTags)
      .where(eq(noteTags.noteId, noteId));

    revalidatePath(`/notes/${noteId}`);
    return { success: true };
  } catch (error) {
    console.error('Delete tags failed:', error);
    throw convertApiError(error);
  }
}
