/**
 * --- filename: components/dashboard/EnrollmentCard.tsx ---
 * Phase: 6
 * Status: Modified
 * Changes: Mobile-responsive layout with vertical stacking
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { PathWithHierarchy } from '@/types/supabase';
import { LoadingButton } from '@/components/ui/LoadingButton';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface EnrollmentCardProps {
	hierarchy: PathWithHierarchy;
	userId: string;
}

export default function EnrollmentCard({ hierarchy }: EnrollmentCardProps) {
	const router = useRouter();
	const [isEnrolling, setIsEnrolling] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleEnroll = async () => {
		setIsEnrolling(true);
		setError(null);

		try {
			const response = await fetch('/api/enroll', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				credentials: 'same-origin',
				body: JSON.stringify({
					pathId: hierarchy.id,
				}),
			});

			if (response.status === 401) {
				setError('You must be signed in to enroll. Please sign in and try again.');
				setIsEnrolling(false);
				return;
			}

			const payload = await response.json().catch(() => ({}));

			if (!response.ok) {
				const msg = payload?.error ?? payload?.message ?? 'Enrollment failed';
				setError(String(msg));
				setIsEnrolling(false);
				return;
			}

			router.refresh();
		} catch (err) {
			console.error('Enroll request failed', err);
			setError('Failed to enroll. Please try again.');
			setIsEnrolling(false);
		}
	};

	// Count total content
	const totalPillars = hierarchy.pillars.length;
	const totalModules = hierarchy.pillars.reduce(
		(sum, pillar) => sum + pillar.realms.reduce((s, realm) => s + realm.modules.length, 0),
		0
	);
	const totalLessons = hierarchy.pillars.reduce(
		(sum, pillar) =>
			sum +
			pillar.realms.reduce(
				(s, realm) => s + realm.modules.reduce((m, mod) => m + mod.lessons.length, 0),
				0
			),
		0
	);

	return (
		<div className="max-w-4xl mx-auto px-4">
			{/* Header */}
			<motion.div
				initial={{ opacity: 0, y: -20 }}
				animate={{ opacity: 1, y: 0 }}
				className="text-center mb-6 md:mb-8"
			>
				<h1 className="text-3xl md:text-4xl font-bold mb-3 bg-gradient-to-r from-[#00ff9f] to-[#39e6ff] bg-clip-text text-transparent">
					Welcome to WDM PathMastery
				</h1>
				<p className="text-gray-400 text-base md:text-lg">Begin your mastery journey in web development</p>
			</motion.div>

			{/* Main enrollment card */}
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ delay: 0.2 }}
				className="bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-2xl p-6 md:p-8 shadow-2xl"
			>
				{/* Journey header */}
				<div className="mb-6">
					<div className="text-sm text-gray-500 uppercase tracking-wide mb-1">Journey</div>
					<div className="text-xl md:text-2xl font-semibold">Web Development</div>
				</div>

				{/* Path selection */}
				<div className="mb-6 md:mb-8">
					<div className="text-sm text-gray-500 uppercase tracking-wide mb-3">Select Your Path</div>

					{/* Active path - Frontend Development */}
					<motion.div
						whileHover={{ scale: 1.01 }}
						className="border-2 border-green-500 rounded-xl p-4 md:p-6 bg-gradient-to-br from-green-950/20 to-green-900/10 mb-4 backdrop-blur-sm"
					>
						<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
							<div>
								<h3 className="text-lg md:text-xl font-semibold text-green-400">{hierarchy.name}</h3>
								<p className="text-gray-400 text-sm mt-1">{hierarchy.description}</p>
							</div>
							<div className="bg-green-500 text-white text-xs px-3 py-1 rounded-full font-semibold self-start sm:self-auto">
								Available
							</div>
						</div>

						{/* Path stats */}
						<div className="grid grid-cols-3 gap-3 md:gap-4 text-sm">
							<div className="text-center p-3 bg-gray-900/50 rounded-lg">
								<div className="text-xl md:text-2xl font-bold text-green-400">{totalPillars}</div>
								<div className="text-xs md:text-sm text-gray-500">Pillars</div>
							</div>
							<div className="text-center p-3 bg-gray-900/50 rounded-lg">
								<div className="text-xl md:text-2xl font-bold text-cyan-400">{totalModules}</div>
								<div className="text-xs md:text-sm text-gray-500">Modules</div>
							</div>
							<div className="text-center p-3 bg-gray-900/50 rounded-lg">
								<div className="text-xl md:text-2xl font-bold text-purple-400">{totalLessons}</div>
								<div className="text-xs md:text-sm text-gray-500">Lessons</div>
							</div>
						</div>
					</motion.div>

					{/* Other paths - Coming soon */}
					<motion.div
						whileHover={{ scale: 1.01 }}
						className="border border-gray-700 rounded-xl p-4 md:p-6 bg-gray-800/30 opacity-60"
					>
						<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
							<div>
								<h3 className="text-base md:text-lg font-semibold text-gray-400">Backend Development</h3>
								<p className="text-gray-500 text-sm mt-1">Server-side mastery path</p>
							</div>
							<div className="bg-gray-600 text-gray-300 text-xs px-3 py-1 rounded-full self-start sm:self-auto">
								Coming Soon
							</div>
						</div>
					</motion.div>
				</div>

				{/* Curriculum preview */}
				<div className="mb-6 md:mb-8">
					<div className="text-sm text-gray-500 uppercase tracking-wide mb-3">What You&apos;ll Master</div>
					<div className="space-y-2">
						{hierarchy.pillars.slice(0, 4).map((pillar, index) => (
							<motion.div
								key={pillar.id}
								initial={{ opacity: 0, x: -20 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ delay: 0.3 + index * 0.1 }}
								className="flex items-center text-sm p-3 bg-gray-900/30 rounded-lg"
							>
								<CheckCircle2 className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
								<span className="text-gray-300">{pillar.name}</span>
							</motion.div>
						))}
					</div>
				</div>

				{/* Error display */}
				{error && (
					<motion.div
						initial={{ opacity: 0, y: -10 }}
						animate={{ opacity: 1, y: 0 }}
						className="mb-4 p-4 bg-red-900/30 border border-red-700 rounded-lg flex items-start gap-3"
					>
						<AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
						<p className="text-red-200 text-sm">{error}</p>
					</motion.div>
				)}

				{/* Enroll button */}
				<LoadingButton
					onClick={handleEnroll}
					loading={isEnrolling}
					loadingText="Enrolling..."
					disabled={isEnrolling}
					className="w-full min-h-[56px]"
					size="lg"
				>
					Enroll in {hierarchy.name}
				</LoadingButton>

				<p className="text-center text-gray-500 text-sm mt-4">
					Once enrolled, your path is locked. Mastery requires commitment.
				</p>
			</motion.div>
		</div>
	);
}