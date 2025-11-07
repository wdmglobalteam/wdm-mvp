/**
 * --- filename: components/checkpoint/ResultCard.tsx ---
 * Phase: 8
 * Status: New
 * Purpose: Individual question result display with feedback
 */

'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';

interface ResultOption {
	id: string;
	text: string;
}

interface ResultCardProps {
	questionNumber: number;
	questionStem: string;
	options: ResultOption[];
	correctAnswer: string;
	userAnswer: string | null;
	isCorrect: boolean;
}

export default function ResultCard({
	questionNumber,
	questionStem,
	options,
	correctAnswer,
	userAnswer,
	isCorrect,
}: ResultCardProps) {
	const optionLetters = ['A', 'B', 'C', 'D'];

	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.3 }}
			className={`
				p-4 md:p-6 rounded-xl border-2 
				${isCorrect ? 'bg-green-950/30 border-green-700' : 'bg-red-950/30 border-red-700'}
			`}
		>
			{/* Header with result indicator */}
			<div className="flex items-start gap-3 mb-4">
				{/* Result icon */}
				<motion.div
					initial={{ scale: 0, rotate: -180 }}
					animate={{ scale: 1, rotate: 0 }}
					transition={{ type: 'spring', delay: 0.1 }}
					className="flex-shrink-0"
				>
					{isCorrect ? (
						<CheckCircle2 className="w-7 h-7 md:w-8 md:h-8 text-green-400" />
					) : (
						<XCircle className="w-7 h-7 md:w-8 md:h-8 text-red-400" />
					)}
				</motion.div>

				{/* Question stem */}
				<div className="flex-1">
					<div className="flex items-center gap-2 mb-2">
						<span className="text-xs md:text-sm text-gray-400">Question {questionNumber}</span>
						<span
							className={`
							px-2 py-0.5 rounded-full text-xs font-semibold
							${
								isCorrect
									? 'bg-green-600/20 text-green-400'
									: 'bg-red-600/20 text-red-400'
							}
						`}
						>
							{isCorrect ? 'Correct' : 'Incorrect'}
						</span>
					</div>
					<p className="font-semibold text-base md:text-lg text-white leading-relaxed">
						{questionStem}
					</p>
				</div>
			</div>

			{/* Options breakdown */}
			<div className="space-y-2 ml-10 md:ml-11">
				{options.map((option, index) => {
					const letter = optionLetters[index];
					const isCorrectOption = option.id === correctAnswer;
					const isUserChoice = option.id === userAnswer;

					return (
						<div
							key={option.id}
							className={`
								p-3 rounded-lg border flex items-center gap-3
								${
									isCorrectOption
										? 'bg-green-900/50 border-green-700'
										: isUserChoice
											? 'bg-red-900/50 border-red-700'
											: 'bg-gray-800 border-gray-700'
								}
							`}
						>
							{/* Option letter */}
							<div
								className={`
								flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center 
								font-bold text-sm
								${
									isCorrectOption
										? 'bg-green-600 text-white'
										: isUserChoice
											? 'bg-red-600 text-white'
											: 'bg-gray-700 text-gray-400'
								}
							`}
							>
								{letter}
							</div>

							{/* Option text */}
							<span
								className={`
								flex-1 text-sm md:text-base
								${isCorrectOption || isUserChoice ? 'text-white font-medium' : 'text-gray-400'}
							`}
							>
								{option.text}
							</span>

							{/* Indicators */}
							<div className="flex items-center gap-2 flex-shrink-0">
								{isCorrectOption && (
									<span className="text-xs md:text-sm text-green-400 font-semibold">✓ Correct</span>
								)}
								{isUserChoice && !isCorrectOption && (
									<span className="text-xs md:text-sm text-red-400 font-semibold">✗ Your answer</span>
								)}
							</div>
						</div>
					);
				})}
			</div>

			{/* Feedback message (only for incorrect answers) */}
			{!isCorrect && (
				<motion.div
					initial={{ opacity: 0, height: 0 }}
					animate={{ opacity: 1, height: 'auto' }}
					transition={{ delay: 0.3 }}
					className="mt-4 ml-10 md:ml-11 p-3 bg-blue-950/30 border border-blue-800 rounded-lg"
				>
					<p className="text-sm text-gray-300">
						💡 <strong className="text-blue-400">Tip:</strong> Review the lesson material to
						understand why this answer is correct.
					</p>
				</motion.div>
			)}
		</motion.div>
	);
}