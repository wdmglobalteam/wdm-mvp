/**
 * --- filename: app/dashboard/loading.tsx ---
 * Phase: 3
 * Status: New
 * Purpose: Dashboard loading skeleton
 */

import { Spinner } from '@/components/ui/Spinner';

export default function DashboardLoading() {
	return (
		<div className="min-h-screen bg-gray-950 text-white">
			{/* Header skeleton */}
			<div className="border-b border-gray-800 bg-gray-900">
				<div className="container mx-auto px-6 py-4">
					<div className="h-8 w-48 bg-gray-800 rounded animate-pulse" />
				</div>
			</div>

			{/* Content skeleton */}
			<div className="container mx-auto px-6 py-8">
				<div className="flex items-center justify-center min-h-[60vh]">
					<div className="text-center space-y-4">
						<Spinner size="xl" />
						<p className="text-gray-400 animate-pulse">Loading your learning journey...</p>
					</div>
				</div>
			</div>
		</div>
	);
}