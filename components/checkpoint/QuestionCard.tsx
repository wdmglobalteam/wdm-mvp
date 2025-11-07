/**
 * --- filename: components/checkpoint/QuestionCard.tsx ---
 * Phase: 8
 * Status: New
 * Purpose: Enhanced question display with keyboard navigation
 */

'use client';

import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

interface QuestionOption {
	id: string;
	text: string;
}

interface QuestionCardProps {
	questionNumber: number;
	totalQuestions: number;
	questionStem: string;
	options: QuestionOption[];
	selectedOption: string | null;
	onSelectOption: (optionId: string) => void;
	isLocked: boolean;
}

export default function QuestionCard({
	questionNumber,
	totalQuestions,
	questionStem,
	options,
	selectedOption,
	onSelectOption,
	isLocked,
}: QuestionCardProps) {
	const optionLetters = ['A', 'B', 'C', 'D'];

	return (
		<motion.div
			initial={{ opacity: 0, x: 50 }}
			animate={{ opacity: 1, x: 0 }}
			exit={{ opacity: 0, x: -50 }}
			transition={{ duration: 0.3 }}
			className="w-full"
		>
			{/* Question header */}
			<div className="mb-6 md:mb-8">
				<div className="flex items-center justify-between mb-4">
					<span className="text-sm md:text-base text-gray-400">
						Question {questionNumber} of {totalQuestions}
					</span>
					{isLocked && selectedOption && (
						<motion.div
							initial={{ scale: 0 }}
							animate={{ scale: 1 }}
							className="flex items-center gap-2 px-3 py-1 bg-green-600/20 border border-green-500 rounded-full"
						>
							<CheckCircle2 className="w-4 h-4 text-green-400" />
							<span className="text-xs md:text-sm text-green-400 font-semibold">Locked In</span>
						</motion.div>
					)}
				</div>

				{/* Question stem */}
				<h3 className="text-xl md:text-2xl font-semibold text-white leading-relaxed">
					{questionStem}
				</h3>
			</div>

			{/* Options */}
			<div className="space-y-3 md:space-y-4">
				{options.map((option, index) => {
					const letter = optionLetters[index];
					const isSelected = selectedOption === option.id;

					return (
						<motion.button
							key={option.id}
							onClick={() => !isLocked && onSelectOption(option.id)}
							disabled={isLocked}
							whileHover={!isLocked ? { scale: 1.02 } : {}}
							whileTap={!isLocked ? { scale: 0.98 } : {}}
							className={`
								group relative w-full p-4 md:p-5 rounded-xl border-2 
								text-left transition-all duration-200 min-h-[64px]
								flex items-center gap-4
								${
									isSelected
										? 'border-green-500 bg-green-950/50 shadow-lg shadow-green-500/20'
										: 'border-gray-700 bg-gray-800 hover:border-gray-600 hover:bg-gray-750'
								}
								${isLocked ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}
							`}
						>
							{/* Option letter badge */}
							<div
								className={`
								flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-lg 
								flex items-center justify-center font-bold text-lg
								transition-all duration-200
								${
									isSelected
										? 'bg-green-600 text-white'
										: 'bg-gray-700 text-gray-400 group-hover:bg-gray-600 group-hover:text-gray-300'
								}
							`}
							>
								{letter}
							</div>

							{/* Option text */}
							<span
								className={`
								flex-1 text-sm md:text-base font-medium
								${isSelected ? 'text-white' : 'text-gray-200'}
							`}
							>
								{option.text}
							</span>

							{/* Selected indicator */}
							{isSelected && (
								<motion.div
									initial={{ scale: 0, rotate: -180 }}
									animate={{ scale: 1, rotate: 0 }}
									transition={{ type: 'spring', stiffness: 300 }}
									className="flex-shrink-0"
								>
									<CheckCircle2 className="w-6 h-6 text-green-400" />
								</motion.div>
							)}

							{/* Glow effect on hover */}
							{!isLocked && !isSelected && (
								<div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
									<div className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-500/10 via-transparent to-green-500/10" />
								</div>
							)}

							{/* Keyboard hint (desktop only) */}
							{!isLocked && (
								<div className="hidden lg:block absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gray-700 border border-gray-600 flex items-center justify-center text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
									{index + 1}
								</div>
							)}
						</motion.button>
					);
				})}
			</div>

			{/* Keyboard hints (mobile hidden) */}
			{!isLocked && (
				<motion.div
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.5 }}
					className="hidden lg:flex items-center justify-center gap-4 mt-6 text-sm text-gray-500"
				>
					<span>Press 1-4 or A-D to select</span>
					<span>•</span>
					<span>Enter to lock in</span>
				</motion.div>
			)}
		</motion.div>
	);
}