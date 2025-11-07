/**
 * --- filename: app/api/admin/lessons/[lessonId]/route.ts ---
 * Phase: 4
 * Status: New
 * Purpose: API endpoints for individual lesson operations (update, delete)
 */

import { NextRequest, NextResponse } from 'next/server';
import { sessionService } from '@/lib/server/sessionService';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { auditLog } from '@/lib/server/auditLogger';

/**
 * PATCH /api/admin/lessons/[lessonId]
 * Update a lesson
 */
export async function PATCH(
	request: NextRequest,
	{ params }: { params: { lessonId: string } }
) {
	try {
		// Verify admin
		const user = await sessionService.getUserWithRole();
		if (!user || user.role !== 'admin') {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
		}

		const { lessonId } = params;
		const body = await request.json();

		const supabase = getSupabaseAdmin();

		// Build update object (only include provided fields)
		const updates: Record<string, unknown> = {};

		if (body.title !== undefined) updates.title = body.title;
		if (body.description !== undefined) updates.description = body.description;
		if (body.order_index !== undefined) updates.order_index = body.order_index;
		if (body.interactivity_json !== undefined) updates.interactivity_json = body.interactivity_json;
		if (body.grading_json !== undefined) updates.grading_json = body.grading_json;
		if (body.published !== undefined) updates.published = body.published;

		const { data, error } = await supabase
			.from('lessons')
			.update(updates)
			.eq('id', lessonId)
			.select()
			.single();

		if (error) {
			console.error('[Admin API] Update lesson error:', error);
			return NextResponse.json({ error: 'Failed to update lesson' }, { status: 500 });
		}

		// Audit log
		await auditLog({
			eventType: 'lesson_updated',
			userId: user.userId,
			metadata: {
				lessonId,
				updates: Object.keys(updates),
			},
		});

		return NextResponse.json({ lesson: data });
	} catch (err) {
		console.error('[Admin API] Unexpected error:', err);
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}

/**
 * DELETE /api/admin/lessons/[lessonId]
 * Delete a lesson
 */
export async function DELETE(
	request: NextRequest,
	{ params }: { params: { lessonId: string } }
) {
	try {
		// Verify admin
		const user = await sessionService.getUserWithRole();
		if (!user || user.role !== 'admin') {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
		}

		const { lessonId } = params;
		const supabase = getSupabaseAdmin();

		// Get lesson title for audit log
		const { data: lesson } = await supabase
			.from('lessons')
			.select('title')
			.eq('id', lessonId)
			.single();

		// Delete lesson
		const { error } = await supabase.from('lessons').delete().eq('id', lessonId);

		if (error) {
			console.error('[Admin API] Delete lesson error:', error);
			return NextResponse.json({ error: 'Failed to delete lesson' }, { status: 500 });
		}

		// Audit log
		await auditLog({
			eventType: 'lesson_deleted',
			userId: user.userId,
			metadata: {
				lessonId,
				title: lesson?.title || 'Unknown',
			},
		});

		return NextResponse.json({ success: true });
	} catch (err) {
		console.error('[Admin API] Unexpected error:', err);
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}

/**
 * GET /api/admin/lessons/[lessonId]
 * Get a single lesson with full details
 */
export async function GET(
	request: NextRequest,
	{ params }: { params: { lessonId: string } }
) {
	try {
		// Verify admin
		const user = await sessionService.getUserWithRole();
		if (!user || user.role !== 'admin') {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
		}

		const { lessonId } = params;
		const supabase = getSupabaseAdmin();

		const { data, error } = await supabase
			.from('lessons')
			.select('*, module:modules(id, name)')
			.eq('id', lessonId)
			.single();

		if (error) {
			console.error('[Admin API] Get lesson error:', error);
			return NextResponse.json({ error: 'Lesson not found' }, { status: 404 });
		}

		return NextResponse.json({ lesson: data });
	} catch (err) {
		console.error('[Admin API] Unexpected error:', err);
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}