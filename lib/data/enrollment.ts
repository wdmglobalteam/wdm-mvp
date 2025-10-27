/** 
 * --- filename: lib/data/enrollment.ts ---
 * Phase: 1
 * Status: Modified
 * Changes: Fixed TypeScript error, improved sequential unlocking logic
 */

import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import type { PathWithHierarchy, Enrollment } from '@/types/supabase';
import type { Database } from '@/types/supabase';

// Type helpers for better inference
type LessonRow = Database['public']['Tables']['lessons']['Row'];
type UserProgressRow = Database['public']['Tables']['user_progress']['Row'];

/**
 * Fetches the complete learning hierarchy for a given path
 * This single query gets everything needed for the dashboard
 * No client-side fetching = no flash
 */
export async function getPathHierarchy(
	pathSlug: string = 'frontend-development'
): Promise<PathWithHierarchy | null> {
	const supabase = getSupabaseAdmin();

	const { data, error } = await supabase
		.from('paths')
		.select(
			`
      id,
      name,
      slug,
      description,
      published,
      order_index,
      created_at,
      pillars!inner (
        id,
        name,
        description,
        order_index,
        published,
        realms!inner (
          id,
          name,
          description,
          order_index,
          published,
          modules!inner (
            id,
            name,
            description,
            order_index,
            published,
            lessons!inner (
              id,
              title,
              description,
              order_index,
              published,
              interactivity_json
            )
          )
        )
      )
    `
		)
		.eq('slug', pathSlug)
		.eq('published', true)
		.eq('pillars.published', true)
		.eq('pillars.realms.published', true)
		.eq('pillars.realms.modules.published', true)
		.eq('pillars.realms.modules.lessons.published', true)
		.order('order_index', { foreignTable: 'pillars' })
		.order('order_index', { foreignTable: 'pillars.realms' })
		.order('order_index', { foreignTable: 'pillars.realms.modules' })
		.order('order_index', { foreignTable: 'pillars.realms.modules.lessons' })
		.single();

	if (error) {
		console.error('[getPathHierarchy] Database error:', {
			error,
			pathSlug,
			code: error.code,
			message: error.message,
			details: error.details
		});
		return null;
	}

	return data as PathWithHierarchy;
}

/**
 * Gets the active enrollment for the current user
 * Returns null if user is not enrolled
 */
export async function getUserEnrollment(userId: string): Promise<Enrollment | null> {
	const supabase = getSupabaseAdmin();

	const { data, error } = await supabase
		.from('enrollments')
		.select('*')
		.eq('user_id', userId)
		.eq('status', 'active')
		.maybeSingle();

	if (error) {
		console.error('[getUserEnrollment] Database error:', {
			error,
			userId,
			code: error.code,
			message: error.message
		});
		return null;
	}

	return data;
}

/**
 * Finds the next incomplete lesson for a user in a given module
 * Used to determine where to redirect when entering a module
 * CRITICAL: Enforces sequential lesson progression
 */
export async function getNextLessonInModule(
	userId: string,
	moduleId: string
): Promise<string | null> {
	const supabase = getSupabaseAdmin();

	// Get all PUBLISHED lessons ordered by order_index (ascending)
	const { data: lessonsData, error: lessonsError } = await supabase
		.from('lessons')
		.select('id, order_index, title')
		.eq('module_id', moduleId)
		.eq('published', true)
		.order('order_index', { ascending: true });

	// ✅ FIX: Proper error handling with typed error object
	if (lessonsError) {
		console.error('[getNextLessonInModule] Database error fetching lessons:', {
			error: lessonsError,
			moduleId,
			userId,
			code: lessonsError.code,
			message: lessonsError.message,
			details: lessonsError.details,
			hint: lessonsError.hint
		});
		return null;
	}

	// ✅ FIX: Separate check for empty results
	if (!lessonsData || lessonsData.length === 0) {
		console.warn('[getNextLessonInModule] No published lessons found in module:', {
			moduleId,
			userId
		});
		return null;
	}

	// Cast to proper type
	const lessons = lessonsData as Pick<LessonRow, 'id' | 'order_index'>[];

	// Get user progress for these lessons
	const { data: progressData, error: progressError } = await supabase
		.from('user_progress')
		.select('target_id, status, mastery_percent')
		.eq('user_id', userId)
		.eq('module_id', moduleId)
		.eq('target_type', 'lesson')
		.in(
			'target_id',
			lessons.map((l) => l.id)
		);

	if (progressError) {
		console.error('[getNextLessonInModule] Progress fetch error:', {
			error: progressError,
			moduleId,
			userId
		});
		// Continue with empty progress - user might be starting fresh
	}

	// Properly typed progress array to avoid implicit any
	const progress: Array<
		Pick<UserProgressRow, 'target_id' | 'status' | 'mastery_percent'>
	> = (progressData ?? []) as Array<
		Pick<UserProgressRow, 'target_id' | 'status' | 'mastery_percent'>
	>;

	// ✅ FIX: Stricter completion criteria - must have 'completed' status AND >= 98% mastery
	const completedLessonIds = new Set<string>(
		progress
			.filter((p) => p.status === 'completed' && (p.mastery_percent ?? 0) >= 98)
			.map((p) => p.target_id)
			.filter((id): id is string => !!id)
	);

	// ✅ FIX: Find FIRST incomplete lesson (strict sequential order)
	const nextLesson = lessons.find((lesson) => !completedLessonIds.has(lesson.id));

	// Return first incomplete lesson OR first lesson if all completed (for review)
	const resultId = nextLesson?.id ?? lessons[0].id;

	console.log('[getNextLessonInModule] Result:', {
		moduleId,
		userId,
		totalLessons: lessons.length,
		completedCount: completedLessonIds.size,
		nextLessonId: resultId,
		nextLessonIndex: nextLesson?.order_index ?? 0
	});

	return resultId;
}
