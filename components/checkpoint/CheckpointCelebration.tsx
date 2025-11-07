/**
 * --- filename: components/checkpoint/CheckpointCelebration.tsx ---
 * Phase: 8
 * Status: New
 * Purpose: Pass/fail celebrations based on 98% threshold
 */

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, TrendingUp, BookOpen } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CheckpointCelebrationProps {
	passed: boolean;
	masteryPercent: number;
	onComplete: () => void;
}

export default function CheckpointCelebration({
	passed,
	masteryPercent,
	onComplete,
}: CheckpointCelebrationProps) {
	const [show, setShow] = useState(true);

	useEffect(() => {
		const timer = setTimeout(() => {
			setShow(false);
			onComplete();
		}, 3000);

		return () => clearTimeout(timer);
	}, [onComplete]);

	if (!show) return null;

	// Perfect score (100%)
	if (masteryPercent === 100) {
		return (
			<AnimatePresence>
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4"
				>
					<motion.div
						initial={{ scale: 0, rotate: -180 }}
						animate={{ scale: 1, rotate: 0 }}
						transition={{ type: 'spring', stiffness: 200 }}
						className="text-center"
					>
						{/* Trophy icon */}
						<motion.div
							animate={{
								y: [0, -20, 0],
								rotate: [0, 5, -5, 0],
							}}
							transition={{
								duration: 2,
								repeat: Infinity,
								repeatType: 'reverse',
							}}
							className="mb-6"
						>
							<Trophy className="w-24 h-24 md:w-32 md:h-32 text-yellow-400 mx-auto" />
						</motion.div>

						{/* Perfect score text */}
						<motion.h2
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.3 }}
							className="text-4xl md:text-6xl font-bold text-yellow-400 mb-4"
						>
							PERFECT SCORE!
						</motion.h2>

						<motion.p
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ delay: 0.5 }}
							className="text-xl md:text-2xl text-gray-300"
						>
							You&apos;re mastering this! 🎉
						</motion.p>

						{/* Confetti effect */}
						<div className="absolute inset-0 pointer-events-none">
							{Array.from({ length: 50 }).map((_, i) => (
								<motion.div
									key={i}
									className="absolute w-2 h-2 rounded-full"
									style={{
										left: `${Math.random() * 100}%`,
										top: '50%',
										backgroundColor: ['#fbbf24', '#34d399', '#60a5fa', '#f472b6'][
											Math.floor(Math.random() * 4)
										],
									}}
									initial={{ y: 0, opacity: 1, scale: 1 }}
									animate={{
										y: [0, -300, -600],
										x: [(Math.random() - 0.5) * 200, (Math.random() - 0.5) * 400],
										opacity: [1, 1, 0],
										scale: [1, 0.5, 0],
									}}
									transition={{
										duration: 2 + Math.random(),
										delay: Math.random() * 0.5,
									}}
								/>
							))}
						</div>
					</motion.div>
				</motion.div>
			</AnimatePresence>
		);
	}

	// Passed (98-99%)
	if (passed) {
		return (
			<AnimatePresence>
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4"
				>
					<motion.div
						initial={{ scale: 0 }}
						animate={{ scale: 1 }}
						transition={{ type: 'spring', stiffness: 200 }}
						className="text-center"
					>
						{/* Checkmark */}
						<motion.div
							initial={{ pathLength: 0 }}
							animate={{ pathLength: 1 }}
							transition={{ duration: 0.5, delay: 0.2 }}
							className="mb-6"
						>
							<svg className="w-24 h-24 md:w-32 md:h-32 mx-auto" viewBox="0 0 100 100">
								<motion.circle
									cx="50"
									cy="50"
									r="45"
									fill="none"
									stroke="#10b981"
									strokeWidth="4"
									initial={{ pathLength: 0 }}
									animate={{ pathLength: 1 }}
									transition={{ duration: 0.5 }}
								/>
								<motion.path
									d="M 25 50 L 40 65 L 75 30"
									fill="none"
									stroke="#10b981"
									strokeWidth="6"
									strokeLinecap="round"
									initial={{ pathLength: 0 }}
									animate={{ pathLength: 1 }}
									transition={{ duration: 0.5, delay: 0.3 }}
								/>
							</svg>
						</motion.div>

						<motion.h2
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.5 }}
							className="text-3xl md:text-5xl font-bold text-green-400 mb-4"
						>
							Checkpoint Passed!
						</motion.h2>

						<motion.p
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={{ delay: 0.7 }}
							className="text-xl text-gray-300"
						>
							{masteryPercent}% mastery achieved
						</motion.p>
					</motion.div>
				</motion.div>
			</AnimatePresence>
		);
	}

	// Failed (< 98%)
	return (
		<AnimatePresence>
			<motion.div
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				exit={{ opacity: 0 }}
				className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4"
			>
				<motion.div
					initial={{ scale: 0 }}
					animate={{ scale: 1 }}
					transition={{ type: 'spring', stiffness: 200 }}
					className="text-center max-w-md"
				>
					{/* Encouraging icon */}
					<motion.div
						animate={{
							y: [0, -10, 0],
						}}
						transition={{
							duration: 2,
							repeat: Infinity,
							repeatType: 'reverse',
						}}
						className="mb-6"
					>
						<TrendingUp className="w-20 h-20 md:w-24 md:h-24 text-orange-400 mx-auto" />
					</motion.div>

					<motion.h2
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.3 }}
						className="text-3xl md:text-4xl font-bold text-orange-400 mb-4"
					>
						Keep Learning!
					</motion.h2>

					<motion.p
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ delay: 0.5 }}
						className="text-lg md:text-xl text-gray-300 mb-6"
					>
						You scored {masteryPercent}%. You need 98% to pass.
					</motion.p>

					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.7 }}
						className="flex items-center justify-center gap-2 text-gray-400"
					>
						<BookOpen className="w-5 h-5" />
						<span>Review the material and try again</span>
					</motion.div>
				</motion.div>
			</motion.div>
		</AnimatePresence>
	);
}