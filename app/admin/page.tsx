/**
 * --- filename: app/admin/page.tsx ---
 * Phase: 4
 * Status: Modified
 * Changes: Complete dashboard redesign with stats, content tree, and quick actions
 */

import { createServerClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/server/adminGuard';
import type { PathWithHierarchyAdmin } from '@/types/supabase-helpers';
import QuickStats from '@/components/admin/QuickStats';
import ContentTree from '@/components/admin/ContentTree';
import Link from 'next/link';
import { Plus, FolderTree, BookOpen } from 'lucide-react';

export default async function AdminDashboard() {
	// Server-side admin verification
	const admin = await requireAdmin();

	const supabase = createServerClient();

	// Fetch comprehensive data
	const [pathsResult, lessonsResult, usersResult] = await Promise.all([
		supabase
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
			.order('order_index'),

		supabase.from('lessons').select('id, published').eq('published', true),

		supabase.from('profiles').select('id').eq('payment_status', 'paid'),
	]);

	const paths = (pathsResult.data as PathWithHierarchyAdmin[]) || [];
	const totalLessons = lessonsResult.data?.length || 0;
	const totalUsers = usersResult.data?.length || 0;

	// Calculate total modules
	const totalModules = paths.reduce(
		(sum, p) =>
			sum +
			p.pillars.reduce((s, pi) => s + pi.realms.reduce((r, re) => r + re.modules.length, 0), 0),
		0
	);

	return (
		<div className="p-6 space-y-8">
			{/* Welcome section */}
			<div>
				<h1 className="text-3xl font-bold mb-2">Welcome back, {admin.email.split('@')[0]}!</h1>
				<p className="text-gray-400">Manage your content and track platform performance.</p>
			</div>

			{/* Quick Stats */}
			<QuickStats
				totalLessons={totalLessons}
				totalModules={totalModules}
				totalUsers={totalUsers}
				completionRate={0}
			/>

			{/* Quick Actions */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				<Link
					href="/admin/lesson/new"
					className="group bg-gradient-to-br from-green-950/30 to-emerald-950/20 border border-green-700/30 rounded-xl p-6 hover:border-green-500/50 transition-all"
				>
					<div className="flex items-center gap-4">
						<div className="p-3 bg-green-500/20 rounded-lg group-hover:bg-green-500/30 transition-colors">
							<Plus className="w-6 h-6 text-green-400" />
						</div>
						<div>
							<h3 className="font-semibold text-white group-hover:text-green-400 transition-colors">
								Create Lesson
							</h3>
							<p className="text-sm text-gray-500">Start from template</p>
						</div>
					</div>
				</Link>

				<Link
					href="/admin/lessons"
					className="group bg-gradient-to-br from-blue-950/30 to-cyan-950/20 border border-blue-700/30 rounded-xl p-6 hover:border-blue-500/50 transition-all"
				>
					<div className="flex items-center gap-4">
						<div className="p-3 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition-colors">
							<BookOpen className="w-6 h-6 text-blue-400" />
						</div>
						<div>
							<h3 className="font-semibold text-white group-hover:text-blue-400 transition-colors">
								View All Lessons
							</h3>
							<p className="text-sm text-gray-500">Search and filter</p>
						</div>
					</div>
				</Link>

				<Link
					href="/admin/content"
					className="group bg-gradient-to-br from-purple-950/30 to-pink-950/20 border border-purple-700/30 rounded-xl p-6 hover:border-purple-500/50 transition-all"
				>
					<div className="flex items-center gap-4">
						<div className="p-3 bg-purple-500/20 rounded-lg group-hover:bg-purple-500/30 transition-colors">
							<FolderTree className="w-6 h-6 text-purple-400" />
						</div>
						<div>
							<h3 className="font-semibold text-white group-hover:text-purple-400 transition-colors">
								Content Tree
							</h3>
							<p className="text-sm text-gray-500">Hierarchy view</p>
						</div>
					</div>
				</Link>
			</div>

			{/* Content Tree Preview */}
			<div>
				<div className="flex items-center justify-between mb-4">
					<h2 className="text-2xl font-bold">Content Overview</h2>
					<Link
						href="/admin/content"
						className="text-sm text-[#00ff9f] hover:text-[#39e6ff] transition-colors"
					>
						View Full Tree →
					</Link>
				</div>
				<ContentTree paths={paths} />
			</div>
		</div>
	);
}