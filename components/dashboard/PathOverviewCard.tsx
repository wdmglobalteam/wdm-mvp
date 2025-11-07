/**
 * --- filename: components/dashboard/PathOverviewCard.tsx ---
 * Phase: 6
 * Status: Modified
 * Changes: Fully responsive layout with vertical stacking on mobile
 */

'use client';

import { motion } from 'framer-motion';
import { GlowCard } from '@/components/ui/GlowCard';
import ProgressRing from './ProgressRing';
import { Zap, BookOpen, Award, TrendingUp } from 'lucide-react';
import type { PathWithHierarchy, Enrollment } from '@/types/supabase';

interface PathOverviewCardProps {
	path: PathWithHierarchy;
	enrollment: Enrollment;
	totalLessons: number;
	completedLessons: number;
}

export default function PathOverviewCard({
	path,
	enrollment,
	totalLessons,
	completedLessons,
}: PathOverviewCardProps) {
	const completionRate = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

	const stats = [
		{
			icon: BookOpen,
			label: 'Total Lessons',
			value: totalLessons,
			color: '#00ff9f',
		},
		{
			icon: Award,
			label: 'Completed',
			value: completedLessons,
			color: '#39e6ff',
		},
		{
			icon: TrendingUp,
			label: 'Mastery',
			value: `${enrollment.progress_percent}%`,
			color: '#a855f7',
		},
	];

	return (
		<GlowCard glowColor="green" className="p-4 md:p-8 group">
			<div className="flex flex-col lg:flex-row items-start lg:items-center gap-6 md:gap-8">
				{/* Left: Path info */}
				<div className="flex-1 space-y-3 md:space-y-4 w-full">
					{/* Badge */}
					<motion.div
						initial={{ opacity: 0, x: -20 }}
						animate={{ opacity: 1, x: 0 }}
						className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-[#00ff9f]/20 to-[#39e6ff]/20 border border-[#00ff9f]/30 rounded-full text-sm md:text-base"
					>
						<Zap className="w-3 h-3 md:w-4 md:h-4 text-[#00ff9f]" />
						<span className="text-xs md:text-sm font-semibold text-[#00ff9f]">Active Path</span>
					</motion.div>

					{/* Path name */}
					<motion.h1
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.1 }}
						className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-[#00ff9f] to-[#39e6ff] bg-clip-text text-transparent leading-tight"
					>
						{path.name}
					</motion.h1>

					{/* Description */}
					<motion.p
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.2 }}
						className="text-gray-400 text-base md:text-lg max-w-2xl"
					>
						{path.description}
					</motion.p>

					{/* Stats */}
					<motion.div
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.3 }}
						className="flex flex-wrap gap-4 md:gap-6"
					>
						{stats.map((stat, index) => {
							const Icon = stat.icon;
							return (
								<div key={stat.label} className="flex items-center gap-2 md:gap-3">
									<div
										className="p-1.5 md:p-2 rounded-lg"
										style={{ backgroundColor: `${stat.color}20` }}
									>
										<Icon className="w-4 h-4 md:w-5 md:h-5" style={{ color: stat.color }} />
									</div>
									<div>
										<p className="text-xl md:text-2xl font-bold text-white">{stat.value}</p>
										<p className="text-xs text-gray-500">{stat.label}</p>
									</div>
								</div>
							);
						})}
					</motion.div>
				</div>

				{/* Right: Progress ring */}
				<motion.div
					initial={{ opacity: 0, scale: 0.8 }}
					animate={{ opacity: 1, scale: 1 }}
					transition={{ delay: 0.4 }}
					className="flex-shrink-0 mx-auto lg:mx-0"
				>
					<ProgressRing
						progress={completionRate}
						size={140}
						strokeWidth={10}
						color="#00ff9f"
						label="Complete"
					/>
				</motion.div>
			</div>

			{/* Background glow effect */}
			<motion.div
				className="absolute -inset-[100px] opacity-30 blur-3xl pointer-events-none"
				animate={{
					background: [
                        'radial-gradient(circle at 20% 50%, rgba(0,255,159,0.3) 0%, transparent 50%)',
						'radial-gradient(circle at 80% 50%, rgba(57,230,255,0.3) 0%, transparent 50%)',
						'radial-gradient(circle at 20% 50%, rgba(0,255,159,0.3) 0%, transparent 50%)',
					],
				}}
				transition={{ duration: 10, repeat: Infinity }}
			/>
		</GlowCard>
	);
}