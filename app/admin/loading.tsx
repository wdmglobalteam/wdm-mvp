/**
 * --- filename: app/admin/loading.tsx ---
 * Phase: 3
 * Status: New
 * Purpose: Admin panel loading skeleton
 */

import { Spinner } from '@/components/ui/Spinner';

export default function AdminLoading() {
	return (
		<div className="min-h-screen bg-gray-950 text-white p-8">
			<div className="max-w-7xl mx-auto">
				<div className="flex items-center justify-center min-h-[80vh]">
					<div className="text-center space-y-4">
						<Spinner size="xl" color="cyan" />
						<p className="text-gray-400 animate-pulse">Loading admin panel...</p>
					</div>
				</div>
			</div>
		</div>
	);
}