/**
 * --- filename: components/lessons/FeedbackPanel.tsx ---
 * Phase: 7
 * Status: New
 * Purpose: Slide-in result panel with actionable feedback
 */

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, TrendingUp, Award } from 'lucide-react';

interface FeedbackPanelProps {
	show: boolean;
	passed: boolean;
	masteryPercent: number;
	attempts: number;
	onTryAgain: () => void;
	onContinue: () => void;
}

export default function FeedbackPanel({
	show,
	passed,
	masteryPercent,
	attempts,
	onTryAgain,
	onContinue,
}: FeedbackPanelProps) {
	return (
		<AnimatePresence>
			{show && (
				<motion.div
					initial={{ y: 100, opacity: 0 }}
					animate={{ y: 0, opacity: 1 }}
					exit={{ y: 100, opacity: 0 }}
					transition={{ type: 'spring', damping: 25, stiffness: 300 }}
					className={`
						fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6
						${passed ? 'bg-gradient-to-t from-green-950/95 to-green-900/90' : 'bg-gradient-to-t from-red-950/95 to-red-900/90'}
						backdrop-blur-lg border-t-2
						${passed ? 'border-green-500' : 'border-red-500'}
					`}
				>
					<div className="container mx-auto max-w-4xl">
						<div className="flex flex-col md:flex-row items-center gap-4">
							{/* Icon */}
							<motion.div
								initial={{ scale: 0, rotate: -180 }}
								animate={{ scale: 1, rotate: 0 }}
								transition={{ type: 'spring', delay: 0.1 }}
								className="flex-shrink-0"
							>
								{passed ? (
									<CheckCircle2 className="w-12 h-12 md:w-16 md:h-16 text-green-400" />
								) : (
									<XCircle className="w-12 h-12 md:w-16 md:h-16 text-red-400" />
								)}
							</motion.div>

							{/* Content */}
							<div className="flex-1 text-center md:text-left">
								<motion.h3
									initial={{ opacity: 0, y: 10 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: 0.2 }}
									className={`text-2xl md:text-3xl font-bold mb-2 ${passed ? 'text-green-400' : 'text-red-400'}`}
								>
									{passed ? '🎉 Lesson Mastered!' : '💪 Keep Trying!'}
								</motion.h3>

								<motion.div
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									transition={{ delay: 0.3 }}
									className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm md:text-base"
								>
									{/* Score */}
									<div className="flex items-center gap-2 text-gray-200">
										<TrendingUp className="w-4 h-4" />
										<span className="font-semibold">{masteryPercent}%</span>
										<span className="text-gray-400">Score</span>
									</div>

									{/* Attempts */}
									<div className="flex items-center gap-2 text-gray-200">
										<Award className="w-4 h-4" />
										<span className="font-semibold">{attempts}</span>
										<span className="text-gray-400">
											{attempts === 1 ? 'Attempt' : 'Attempts'}
										</span>
									</div>

									{/* Achievement badge */}
									{passed && masteryPercent === 100 && (
										<motion.div
											initial={{ scale: 0 }}
											animate={{ scale: 1 }}
											transition={{ delay: 0.5, type: 'spring' }}
											className="px-3 py-1 bg-yellow-500/20 border border-yellow-500 rounded-full text-yellow-400 text-xs font-semibold"
										>
											PERFECT!
										</motion.div>
									)}
								</motion.div>
							</div>

							{/* Actions */}
							<motion.div
								initial={{ opacity: 0, x: 20 }}
								animate={{ opacity: 1, x: 0 }}
								transition={{ delay: 0.4 }}
								className="flex flex-col sm:flex-row gap-3 w-full md:w-auto"
							>
								{!passed && (
									<button
										onClick={onTryAgain}
										className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-lg transition-colors min-h-[48px] whitespace-nowrap"
									>
										Try Again
									</button>
								)}

								{passed && (
									<button
										onClick={onContinue}
										className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors min-h-[48px] whitespace-nowrap flex items-center justify-center gap-2"
									>
										Continue →
									</button>
								)}
							</motion.div>
						</div>
					</div>
				</motion.div>
			)}
		</AnimatePresence>
	);
}