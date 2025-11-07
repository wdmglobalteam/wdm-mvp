/**
 * --- filename: app/admin/lesson/new/page.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Create new lesson page with template selection
 */

import { requireAdmin } from '@/lib/server/adminGuard';
import { createServerClient } from '@/lib/supabase/server';
import NewLessonClient from './NewLessonClient';

export default async function NewLessonPage({
	searchParams,
}: {
	searchParams: { moduleId?: string };
}) {
	await requireAdmin();

	const supabase = createServerClient();

	// Fetch modules for selection
	const { data: modules } = await supabase
		.from('modules')
		.select('id, name, realm:realms(name)')
		.order('order_index');

	return (
		<NewLessonClient
			modules={modules || []}
			preselectedModuleId={searchParams.moduleId}
		/>
	);
}