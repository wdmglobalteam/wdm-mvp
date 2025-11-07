/**
 * --- filename: app/module/[moduleId]/lesson/[lessonId]/loading.tsx ---
 * Phase: 3
 * Status: New
 * Purpose: Lesson page loading skeleton
 */

import { Spinner } from '@/components/ui/Spinner';

export default function LessonLoading() {
	return (
		<div className="min-h-screen bg-gray-950 text-white">
			{/* Header skeleton */}
			<div className="border-b border-gray-800 bg-gray-900">
				<div className="container mx-auto px-6 py-4">
					<div className="space-y-2">
						<div className="h-4 w-64 bg-gray-800 rounded animate-pulse" />
						<div className="h-6 w-80 bg-gray-700 rounded animate-pulse" />
					</div>
				</div>
			</div>

			{/* Lesson content skeleton */}
			<div className="container mx-auto px-6 py-8 max-w-5xl">
				<div className="flex items-center justify-center min-h-[60vh]">
					<div className="text-center space-y-4">
						<Spinner size="xl" color="cyan" />
						<p className="text-gray-400 animate-pulse">Preparing your lesson...</p>
					</div>
				</div>
			</div>
		</div>
	);
}