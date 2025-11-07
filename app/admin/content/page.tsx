/**
 * --- filename: app/admin/content/page.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Full content tree view page
 */

import { createServerClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/server/adminGuard';
import type { PathWithHierarchyAdmin } from '@/types/supabase-helpers';
import ContentTree from '@/components/admin/ContentTree';

export default async function ContentPage() {
	await requireAdmin();

	const supabase = createServerClient();

	const { data: pathsData } = await supabase
		.from('paths')
		.select(
			`
        id, name, published, order_index,
        pillars (
          id, name, published, order_index,
          realms (
            id, name, published, order_index,
            modules (
              id, name, published, order_index,
              lessons (id, title, published, order_index)
            )
          )
        )
      `
		)
		.order('order_index');

	const paths = (pathsData as PathWithHierarchyAdmin[]) || [];

	return (
		<div className="p-6">
			<div className="mb-6">
				<h1 className="text-2xl font-bold">Content Hierarchy</h1>
				<p className="text-gray-400 text-sm mt-1">
					Manage your entire content structure in one place
				</p>
			</div>
			<ContentTree paths={paths} />
		</div>
	);
}