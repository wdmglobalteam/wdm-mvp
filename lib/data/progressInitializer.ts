/**
 * --- filename: lib/data/progressInitializer.ts ---
 * Phase: 1
 * Status: New
 * Purpose: Initialize user progress records on enrollment
 */

import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import type { Database } from '@/types/supabase';

type UserProgressInsert = Database['public']['Tables']['user_progress']['Insert'];

/**
 * Represents a lesson with its deeply nested path relation (via module → realm → pillar → path)
 */
interface LessonWithPath {
	id: string;
	module_id: string;
	module: {
		realm_id: string;
		realm: {
			pillar_id: string;
			pillar: {
				path_id: string;
			};
		};
	};
}

/**
 * Initializes progress records for all lessons in a path when user enrolls.
 * This prevents issues with missing progress records.
 */
export async function initializePathProgress(
	userId: string,
	pathId: string
): Promise<{ success: boolean; error?: string }> {
	const supabase = getSupabaseAdmin();

	try {
		// Get all lessons in this path (with nested relations)
		const { data: lessons, error: lessonsError } = await supabase
			.from('lessons')
			.select(
				`
          id,
          module_id,
          module:modules!inner(
            realm_id,
            realm:realms!inner(
              pillar_id,
              pillar:pillars!inner(
                path_id
              )
            )
          )
        `
			)
			.eq('published', true);

		if (lessonsError) {
			console.error('[initializePathProgress] Failed to fetch lessons:', lessonsError);
			return { success: false, error: lessonsError.message };
		}

		if (!lessons || lessons.length === 0) {
			return { success: true }; // No lessons to initialize
		}

		// Filter lessons belonging to this path
		const pathLessons = (lessons as LessonWithPath[]).filter(
			(lesson) => lesson.module.realm.pillar.path_id === pathId
		);

		// Check which progress records already exist
		const { data: existingProgress } = await supabase
			.from('user_progress')
			.select('target_id')
			.eq('user_id', userId)
			.eq('target_type', 'lesson')
			.in(
				'target_id',
				pathLessons.map((l) => l.id)
			);

		const existingIds = new Set(existingProgress?.map((p) => p.target_id) ?? []);

		// Create progress records for lessons that don't have them
		const progressRecords: UserProgressInsert[] = pathLessons
			.filter((lesson) => !existingIds.has(lesson.id))
			.map((lesson) => ({
				user_id: userId,
				target_type: 'lesson',
				target_id: lesson.id,
				module_id: lesson.module_id,
				status: 'not_started',
				mastery_percent: 0,
				attempts: 0,
				metadata: {}
			}));

		if (progressRecords.length > 0) {
			const { error: insertError } = await supabase.from('user_progress').insert(progressRecords);

			if (insertError) {
				console.error('[initializePathProgress] Failed to insert progress:', insertError);
				return { success: false, error: insertError.message };
			}

			console.log(`[initializePathProgress] Initialized ${progressRecords.length} progress records`);
		}

		return { success: true };
	} catch (err) {
		const error = err as Error;
		console.error('[initializePathProgress] Unexpected error:', error);
		return { success: false, error: error.message };
	}
}
