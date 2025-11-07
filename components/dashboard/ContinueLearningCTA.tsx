/**
 * --- filename: components/dashboard/ContinueLearningCTA.tsx ---
 * Phase: 5
 * Status: New
 * Purpose: Prominent continue learning button with contextual info
 */

'use client';

import { motion } from 'framer-motion';
import { Play, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { LoadingButton } from '@/components/ui/LoadingButton';
import { useState } from 'react';

interface ContinueLearningCTAProps {
	nextLessonUrl: string | null;
	currentModuleName?: string;
	currentLessonTitle?: string;
}

export default function ContinueLearningCTA({
	nextLessonUrl,
	currentModuleName,
	currentLessonTitle,
}: ContinueLearningCTAProps) {
	const router = useRouter();
	const [isNavigating, setIsNavigating] = useState(false);

	const handleClick = () => {
		if (nextLessonUrl) {
			setIsNavigating(true);
			router.push(nextLessonUrl);
		}
	};

	if (!nextLessonUrl) {
		return (
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				className="relative overflow-hidden rounded-2xl border border-gray-800/50 bg-gradient-to-br from-gray-900/90 to-gray-950/90 p-8 text-center"
			>
				<Sparkles className="w-12 h-12 mx-auto mb-4 text-[#00ff9f]" />
				<h3 className="text-2xl font-bold mb-2 bg-gradient-to-r from-[#00ff9f] to-[#39e6ff] bg-clip-text text-transparent">
					You&apos;re All Caught Up!
				</h3>
				<p className="text-gray-400">
					You&apos;ve completed all available lessons. New content coming soon!
				</p>
			</motion.div>
		);
	}

	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			whileHover={{ y: -4 }}
			className="relative overflow-hidden rounded-2xl border-2 border-[#00ff9f]/30 bg-gradient-to-br from-gray-900/90 to-gray-950/90 p-8"
			style={{
				boxShadow: '0 0 40px rgba(0, 255, 159, 0.2), 0 8px 32px rgba(0, 0, 0, 0.4)',
			}}
		>
			{/* Animated background glow */}
			<motion.div
				className="absolute inset-0 opacity-20"
				animate={{
					background: [
						'radial-gradient(circle at 0% 0%, rgba(0,255,159,0.4) 0%, transparent 50%)',
						'radial-gradient(circle at 100% 100%, rgba(57,230,255,0.4) 0%, transparent 50%)',
						'radial-gradient(circle at 0% 0%, rgba(0,255,159,0.4) 0%, transparent 50%)',
					],
				}}
				transition={{ duration: 5, repeat: Infinity }}
			/>

			<div className="relative z-10 space-y-4">
				{/* Top info */}
				<div className="text-center space-y-2">
					<motion.div
						animate={{ scale: [1, 1.1, 1] }}
						transition={{ duration: 2, repeat: Infinity }}
						className="inline-flex items-center gap-2 px-3 py-1 bg-[#00ff9f]/20 border border-[#00ff9f]/30 rounded-full"
					>
						<span className="w-2 h-2 bg-[#00ff9f] rounded-full animate-pulse" />
						<span className="text-xs font-semibold text-[#00ff9f]">READY TO CONTINUE</span>
					</motion.div>

					{currentModuleName && (
						<p className="text-sm text-gray-400">
							<span className="text-gray-500">Module:</span> {currentModuleName}
						</p>
					)}

					{currentLessonTitle && (
						<h3 className="text-xl font-bold text-white">{currentLessonTitle}</h3>
					)}
				</div>

				{/* CTA Button */}
				<LoadingButton
					onClick={handleClick}
					loading={isNavigating}
					loadingText="Loading lesson..."
					size="lg"
					className="w-full group"
				>
					<Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
					Continue Learning
				</LoadingButton>
			</div>

			{/* Corner sparkles */}
			<Sparkles className="absolute top-4 right-4 w-6 h-6 text-[#39e6ff] opacity-50" />
			<Sparkles className="absolute bottom-4 left-4 w-4 h-4 text-[#00ff9f] opacity-30" />
		</motion.div>
	);
}