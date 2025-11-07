/**
 * --- filename: app/admin/lesson/[lessonId]/edit/page.tsx ---
 * Phase: 2
 * Status: Modified
 * Changes: Added server-side admin guard
 */

import { createServerClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import LessonEditorClient from './LessonEditorClient';
import type { Database } from '@/types/supabase';
import { requireAdmin } from '@/lib/server/adminGuard';

type LessonRow = Database['public']['Tables']['lessons']['Row'];

export default async function LessonEditPage({ params }: { params: { lessonId: string } }) {
	// ✅ PHASE 2: Server-side admin verification
	await requireAdmin();

	const supabase = createServerClient();

	// Fetch lesson
	const { data: lessonData, error } = await supabase
		.from('lessons')
		.select('*, module:modules(id, name)')
		.eq('id', params.lessonId)
		.single();

	if (error || !lessonData) {
		notFound();
	}

	const lesson = lessonData as LessonRow & {
		module: {
			id: string;
			name: string;
		} | null;
	};

	return <LessonEditorClient lesson={lesson} />;
}