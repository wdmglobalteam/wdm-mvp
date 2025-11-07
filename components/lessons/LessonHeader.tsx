/**
 * --- filename: components/lessons/LessonHeader.tsx ---
 * Phase: 7
 * Status: New
 * Purpose: Clean, minimal header for lesson pages
 */

'use client';

import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';

interface LessonHeaderProps {
	moduleName: string;
	lessonTitle: string;
	lessonIndex: number;
	moduleId: string;
	masteryPercent?: number;
}

export default function LessonHeader({
	moduleName,
	lessonTitle,
	lessonIndex,
	moduleId,
	masteryPercent,
}: LessonHeaderProps) {
	return (
		<header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-[57px] z-40">
			<div className="container mx-auto px-4 md:px-6 py-3 md:py-4">
				{/* Breadcrumb */}
				<nav className="flex items-center gap-2 text-xs md:text-sm text-gray-400 mb-2">
					<Link
						href="/dashboard"
						className="hover:text-green-400 transition-colors flex items-center gap-1"
					>
						<ChevronLeft className="w-3 h-3" />
						Dashboard
					</Link>
					<span>/</span>
					<Link
						href={`/module/${moduleId}`}
						className="hover:text-green-400 transition-colors truncate max-w-[200px]"
					>
						{moduleName}
					</Link>
					<span className="hidden sm:inline">/</span>
					<span className="text-green-400 hidden sm:inline">Lesson {lessonIndex + 1}</span>
				</nav>

				{/* Title with optional progress ring */}
				<div className="flex items-center justify-between">
					<h1 className="text-lg md:text-2xl font-bold text-white">{lessonTitle}</h1>

					{masteryPercent !== undefined && masteryPercent > 0 && (
						<motion.div
							className="flex items-center gap-2"
							initial={{ opacity: 0, scale: 0.8 }}
							animate={{ opacity: 1, scale: 1 }}
							transition={{ duration: 0.3 }}
						>
							{/* Mini progress ring */}
							<div className="relative w-10 h-10 md:w-12 md:h-12">
								<svg className="w-full h-full transform -rotate-90">
									{/* Background circle */}
									<circle
										cx="50%"
										cy="50%"
										r="40%"
										fill="none"
										stroke="currentColor"
										strokeWidth="3"
										className="text-gray-800"
									/>
									{/* Progress circle */}
									<motion.circle
										cx="50%"
										cy="50%"
										r="40%"
										fill="none"
										stroke="currentColor"
										strokeWidth="3"
										strokeLinecap="round"
										className="text-green-500"
										initial={{ pathLength: 0 }}
										animate={{ pathLength: masteryPercent / 100 }}
										transition={{ duration: 1, ease: 'easeOut' }}
										style={{
											pathLength: masteryPercent / 100,
										}}
									/>
								</svg>
								{/* Percentage text */}
								<div className="absolute inset-0 flex items-center justify-center">
									<span className="text-[10px] md:text-xs font-bold text-green-400">
										{masteryPercent}%
									</span>
								</div>
							</div>
						</motion.div>
					)}
				</div>
			</div>
		</header>
	);
}