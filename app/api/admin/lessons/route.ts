/**
 * --- filename: app/api/admin/lessons/route.ts ---
 * Phase: 4
 * Status: New
 * Purpose: API endpoints for lesson management (list, create)
 */

import { NextRequest, NextResponse } from 'next/server';
import { sessionService } from '@/lib/server/sessionService';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { auditLog } from '@/lib/server/auditLogger';

/**
 * GET /api/admin/lessons
 * List all lessons (with optional filters)
 */
export async function GET(request: NextRequest) {
	try {
		// Verify admin
		const user = await sessionService.getUserWithRole();
		if (!user || user.role !== 'admin') {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
		}

		const supabase = getSupabaseAdmin();
		const searchParams = request.nextUrl.searchParams;
		const moduleId = searchParams.get('moduleId');

		let query = supabase.from('lessons').select('*, module:modules(id, name)').order('order_index');

		if (moduleId) {
			query = query.eq('module_id', moduleId);
		}

		const { data, error } = await query;

		if (error) {
			console.error('[Admin API] List lessons error:', error);
			return NextResponse.json({ error: 'Failed to fetch lessons' }, { status: 500 });
		}

		return NextResponse.json({ lessons: data });
	} catch (err) {
		console.error('[Admin API] Unexpected error:', err);
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}

/**
 * POST /api/admin/lessons
 * Create a new lesson
 */
export async function POST(request: NextRequest) {
	try {
		// Verify admin
		const user = await sessionService.getUserWithRole();
		if (!user || user.role !== 'admin') {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
		}

		const body = await request.json();
		const {
			module_id,
			title,
			description,
			order_index,
			interactivity_json,
			grading_json,
			published,
		} = body;

		if (!module_id || !title) {
			return NextResponse.json(
				{ error: 'module_id and title are required' },
				{ status: 400 }
			);
		}

		const supabase = getSupabaseAdmin();

		const { data, error } = await supabase
			.from('lessons')
			.insert({
				module_id,
				title,
				description: description || null,
				order_index: order_index ?? 0,
				interactivity_json: interactivity_json || null,
				grading_json: grading_json || null,
				published: published ?? false,
				required_mastery_percent: 98,
				json_schema_version: '1.0',
			})
			.select()
			.single();

		if (error) {
			console.error('[Admin API] Create lesson error:', error);
			return NextResponse.json({ error: 'Failed to create lesson' }, { status: 500 });
		}

		// Audit log
		await auditLog({
			eventType: 'lesson_created',
			userId: user.userId,
			metadata: {
				lessonId: data.id,
				title,
				module_id,
			},
		});

		return NextResponse.json({ lesson: data }, { status: 201 });
	} catch (err) {
		console.error('[Admin API] Unexpected error:', err);
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}