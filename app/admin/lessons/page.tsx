/**
 * --- filename: app/admin/lessons/page.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Lesson management page with table view
 */

import { createServerClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/server/adminGuard';
import LessonTableClient from './LessonTableClient';
import type { Database } from '@/types/supabase';

type LessonRow = Database['public']['Tables']['lessons']['Row'] & {
	module?: {
		id: string;
		name: string;
	};
};

export default async function LessonsPage() {
	await requireAdmin();

	const supabase = createServerClient();

	// Fetch all lessons with module info
	const { data: lessonsData } = await supabase
		.from('lessons')
		.select('*, module:modules(id, name)')
		.order('created_at', { ascending: false });

	const lessons = (lessonsData || []) as LessonRow[];

	return (
		<div className="p-6">
			<LessonTableClient lessons={lessons} />
		</div>
	);
}