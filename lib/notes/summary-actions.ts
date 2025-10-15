// lib/notes/summary-actions.ts
// Summary management server actions
// Provides server actions for summary generation, regeneration, deletion, etc.
// Related files: lib/ai/summarization.ts, lib/notes/summary-queries.ts

'use server'

import { revalidatePath } from 'next/cache'
import { generateNoteSummary, validateSummaryQuality } from '@/lib/ai/summarization'
import { 
  getSummaryByNoteId, 
  createSummary, 
  updateSummary, 
  deleteSummary 
} from './summary-queries'
import { getNoteById } from './note-queries'

/**
 * Generate summary for a note
 */
export async function generateSummaryAction(noteId: string): Promise<{
  success: boolean
  summary?: string
  error?: string
}> {
  try {
    // Check if note exists
    const note = await getNoteById(noteId)
    if (!note) {
      return { success: false, error: 'Note not found' }
    }

    // Check note content
    if (!note.content || note.content.length < 50) {
      return { success: false, error: 'At least 50 characters required for summary generation' }
    }

    // Generate summary
    const result = await generateNoteSummary(note.content, {
      style: 'bullet',
      maxLength: 300,
      language: 'ko'
    })

    // Validate summary quality
    const quality = validateSummaryQuality(result.summary, note.content)
    if (!quality.isValid) {
      console.warn('Summary quality issues:', quality.issues)
    }

    // Check if summary already exists
    const existingSummary = await getSummaryByNoteId(noteId)
    
    if (existingSummary) {
      // Update existing summary
      await updateSummary(noteId, result.summary, result.model)
    } else {
      // Create new summary
      await createSummary({
        noteId,
        content: result.summary,
        model: result.model
      })
    }

    // Revalidate paths
    revalidatePath('/notes')
    revalidatePath(/notes/)

    return { 
      success: true, 
      summary: result.summary 
    }
  } catch (error) {
    console.error('Summary generation failed:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Summary generation failed' 
    }
  }
}

/**
 * Regenerate summary for a note
 */
export async function regenerateSummaryAction(noteId: string): Promise<{
  success: boolean
  summary?: string
  error?: string
}> {
  try {
    // Check if note exists
    const note = await getNoteById(noteId)
    if (!note) {
      return { success: false, error: 'Note not found' }
    }

    // Regenerate summary
    const result = await generateNoteSummary(note.content, {
      style: 'bullet',
      maxLength: 300,
      language: 'ko',
      temperature: 0.7 // Use slightly different temperature for regeneration
    })

    // Update summary
    await updateSummary(noteId, result.summary, result.model)

    // Revalidate paths
    revalidatePath('/notes')
    revalidatePath(/notes/)

    return { 
      success: true, 
      summary: result.summary 
    }
  } catch (error) {
    console.error('Summary regeneration failed:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Summary regeneration failed' 
    }
  }
}

/**
 * Delete summary for a note
 */
export async function deleteSummaryAction(noteId: string): Promise<{
  success: boolean
  error?: string
}> {
  try {
    await deleteSummary(noteId)

    // Revalidate paths
    revalidatePath('/notes')
    revalidatePath(/notes/)

    return { success: true }
  } catch (error) {
    console.error('Summary deletion failed:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Summary deletion failed' 
    }
  }
}

/**
 * Async summary generation (background processing)
 */
export async function generateSummaryAsync(noteId: string, content: string): Promise<void> {
  try {
    // Minimum length check
    if (content.length < 50) {
      return
    }

    // Generate summary
    const result = await generateNoteSummary(content, {
      style: 'bullet',
      maxLength: 300,
      language: 'ko'
    })

    // Save summary
    const existingSummary = await getSummaryByNoteId(noteId)
    
    if (existingSummary) {
      await updateSummary(noteId, result.summary, result.model)
    } else {
      await createSummary({
        noteId,
        content: result.summary,
        model: result.model
      })
    }

    // Revalidate paths
    revalidatePath('/notes')
    revalidatePath(/notes/)

  } catch (error) {
    console.error('Async summary generation failed:', error)
    // Log error but don't notify user for async processing
  }
}
