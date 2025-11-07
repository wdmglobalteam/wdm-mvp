/**
 * --- filename: components/lessons/CheckpointModal.tsx ---
 * Phase: 8
 * Status: Fixed (ESLint + Dependency Cleanup)
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { CheckpointQuestion } from '@/types/checkpoint';
import { useCheckpointTimer } from '@/lib/hooks/useCheckpointTimer';
import TimerDisplay from '@/components/checkpoint/TimerDisplay';
import QuestionCard from '@/components/checkpoint/QuestionCard';
import ResultCard from '@/components/checkpoint/ResultCard';
import CheckpointCelebration from '@/components/checkpoint/CheckpointCelebration';
import KeyboardHint from '@/components/checkpoint/KeyboardHint';

interface CheckpointModalProps {
	checkpointId: string;
	questions: CheckpointQuestion[];
	onComplete: (passed: boolean) => void;
	onAbort: () => void;
}

interface CheckpointResultRow {
	questionId: string;
	correct: boolean;
	correctAnswer: string;
	userAnswer: string | null;
	questionStem: string;
	options: Array<{ id: string; text: string }>;
}

interface CheckpointResult {
	passed: boolean;
	mastery_percent: number;
	results: CheckpointResultRow[];
}

// ✅ PHASE 8: 98% pass threshold (WDM standard)
const PASS_THRESHOLD = 98;

export default function CheckpointModal({
	checkpointId,
	questions,
	onComplete,
	onAbort,
}: CheckpointModalProps) {
	const [currentIndex, setCurrentIndex] = useState(0);
	const [answers, setAnswers] = useState<
		{
			questionId: string;
			selectedOption: string;
			timestamp: string;
		}[]
	>([]);
	const [selectedOption, setSelectedOption] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [showResults, setShowResults] = useState(false);
	const [results, setResults] = useState<CheckpointResult | null>(null);
	const [showCelebration, setShowCelebration] = useState(false);

	const currentQuestion = questions[currentIndex];

	const handleAnswer = useCallback(
		async (optionId: string | null) => {
			if (!currentQuestion) return;

			// Record answer
			const newAnswers = [
				...answers,
				{
					questionId: currentQuestion.id,
					selectedOption: optionId ?? '',
					timestamp: new Date().toISOString(),
				},
			];
			setAnswers(newAnswers);

			// Move to next question or complete
			if (currentIndex < questions.length - 1) {
				setCurrentIndex((prev) => prev + 1);
				setSelectedOption(null);
			} else {
				// All questions answered - submit
				setIsSubmitting(true);

				try {
					const response = await fetch('/api/checkpoint/complete', {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({
							checkpointId,
							answers: newAnswers,
						}),
					});

					const data = await response.json();

					if (response.ok) {
						setResults(data as CheckpointResult);
						setShowResults(true);

						// Show celebration overlay
						setTimeout(() => {
							setShowCelebration(true);
						}, 500);
					} else {
						throw new Error(data.error || 'Unknown server error');
					}
				} catch (error) {
					console.error('Checkpoint submission error:', error);
					alert('Failed to submit checkpoint. Please try again.');
					onAbort();
				} finally {
					setIsSubmitting(false);
				}
			}
		},
		[answers, currentIndex, currentQuestion, questions, checkpointId, onAbort]
	);

	// 🧭 Handlers wrapped in useCallback for stable deps
	const handleOptionSelect = useCallback(
		(optionId: string) => {
			if (selectedOption) return; // Already selected
			setSelectedOption(optionId);

			// Auto-submit after brief delay
			setTimeout(() => {
				handleAnswer(optionId);
			}, 500);
		},
		[handleAnswer, selectedOption] // depends only on selectedOption
	);

	// Timer hook with auto-submit
	const { timeLeft, status, progress } = useCheckpointTimer({
		initialTime: currentQuestion?.timerSeconds ?? 20,
		onTimeout: () => handleAnswer(null),
		isPaused: isSubmitting || showResults,
	});

	// Keyboard navigation (clean deps)
	useEffect(() => {
		if (!currentQuestion || selectedOption || showResults) return;

		const handleKeyPress = (e: KeyboardEvent) => {
			const key = e.key.toLowerCase();

			// Option selection: 1–4 or A–D
			if (['1', '2', '3', '4'].includes(key)) {
				const index = parseInt(key) - 1;
				if (currentQuestion.options[index]) {
					handleOptionSelect(currentQuestion.options[index].id);
				}
			} else if (['a', 'b', 'c', 'd'].includes(key)) {
				const index = ['a', 'b', 'c', 'd'].indexOf(key);
				if (currentQuestion.options[index]) {
					handleOptionSelect(currentQuestion.options[index].id);
				}
			}

			// Lock in with Enter (if option selected)
			if (key === 'enter' && selectedOption) {
				handleAnswer(selectedOption);
			}

			// Abort with Escape
			if (key === 'escape') {
				if (window.confirm('Are you sure you want to exit the checkpoint?')) {
					onAbort();
				}
			}
		};

		window.addEventListener('keydown', handleKeyPress);
		return () => window.removeEventListener('keydown', handleKeyPress);
	}, [
		currentQuestion,
		selectedOption,
		showResults,
		onAbort,
		handleOptionSelect,
		handleAnswer,
	]);

	const handleContinue = () => {
		onComplete(results?.passed ?? false);
	};

	if (!currentQuestion && !showResults) {
		return null;
	}

	// ✅ Results screen with dynamic threshold
	if (showResults && results) {
		return (
			<>
				<div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 md:p-6 overflow-y-auto">
					<motion.div
						initial={{ opacity: 0, scale: 0.9 }}
						animate={{ opacity: 1, scale: 1 }}
						className="max-w-3xl w-full bg-gray-900 border-2 border-gray-800 rounded-2xl p-6 md:p-8 my-8"
					>
						{/* Header */}
						<div className="text-center mb-8">
							<motion.h2
								initial={{ opacity: 0, y: -20 }}
								animate={{ opacity: 1, y: 0 }}
								className={`text-3xl md:text-4xl font-bold mb-2 ${
									results.passed ? 'text-green-400' : 'text-orange-400'
								}`}
							>
								{results.passed ? '✓ Checkpoint Passed!' : '⚠ Checkpoint Not Passed'}
							</motion.h2>

							<motion.p
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								transition={{ delay: 0.2 }}
								className="text-xl text-gray-400"
							>
								Score: {results.mastery_percent}% (
								{results.results.filter((r) => r.correct).length}/{questions.length} correct)
							</motion.p>

							{!results.passed && (
								<motion.p
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									transition={{ delay: 0.3 }}
									className="text-sm text-gray-500 mt-2"
								>
									You need {PASS_THRESHOLD}% to pass. Review the lessons and try again.
								</motion.p>
							)}
						</div>

						{/* Per-question results */}
						<div className="space-y-4 mb-8 max-h-96 overflow-y-auto">
							{results.results.map((result, idx) => (
								<ResultCard
									key={result.questionId}
									questionNumber={idx + 1}
									questionStem={result.questionStem}
									options={result.options}
									correctAnswer={result.correctAnswer}
									userAnswer={result.userAnswer}
									isCorrect={result.correct}
								/>
							))}
						</div>

						{/* Continue button */}
						<button
							onClick={handleContinue}
							className={`
								w-full font-semibold py-4 rounded-lg transition-colors
								${
									results.passed
										? 'bg-green-600 hover:bg-green-700 text-white'
										: 'bg-orange-600 hover:bg-orange-700 text-white'
								}
							`}
						>
							{results.passed ? 'Continue Learning' : 'Review & Try Again'}
						</button>
					</motion.div>
				</div>

				{/* Celebration overlay */}
				{showCelebration && (
					<CheckpointCelebration
						passed={results.passed}
						masteryPercent={results.mastery_percent}
						onComplete={() => setShowCelebration(false)}
					/>
				)}
			</>
		);
	}

	// ✅ Question screen (unchanged)
	return (
		<>
			<div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 md:p-6">
				<motion.div
					key={currentIndex}
					initial={{ opacity: 0, scale: 0.95 }}
					animate={{ opacity: 1, scale: 1 }}
					exit={{ opacity: 0, scale: 0.95 }}
					transition={{ duration: 0.3 }}
					className="max-w-3xl w-full bg-gradient-to-br from-gray-900 to-gray-950 border-2 border-gray-800 rounded-2xl p-6 md:p-8"
				>
					{/* Header with timer */}
					<div className="flex items-center justify-between mb-8">
						<div>
							<h2 className="text-2xl md:text-3xl font-bold text-white mb-1">
								Checkpoint Challenge
							</h2>
							<p className="text-sm md:text-base text-gray-400">
								Answer all questions correctly to pass ({PASS_THRESHOLD}% required)
							</p>
						</div>

						<TimerDisplay timeLeft={timeLeft} status={status} progress={progress} />
					</div>

					{/* Progress bar */}
					<div className="w-full bg-gray-800 rounded-full h-3 mb-8">
						<motion.div
							className="bg-gradient-to-r from-green-600 to-green-400 h-3 rounded-full"
							initial={{ width: 0 }}
							animate={{
								width: `${((currentIndex + 1) / questions.length) * 100}%`,
							}}
							transition={{ duration: 0.5 }}
						/>
					</div>

					{/* Question card */}
					<AnimatePresence mode="wait">
						<QuestionCard
							key={currentQuestion.id}
							questionNumber={currentIndex + 1}
							totalQuestions={questions.length}
							questionStem={currentQuestion.stem}
							options={currentQuestion.options}
							selectedOption={selectedOption}
							onSelectOption={handleOptionSelect}
							isLocked={selectedOption !== null}
						/>
					</AnimatePresence>

					{/* Loading state */}
					{isSubmitting && (
						<motion.div
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							className="mt-6 text-center"
						>
							<div className="inline-flex items-center gap-3 px-6 py-3 bg-gray-800 border border-gray-700 rounded-lg">
								<div className="w-5 h-5 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
								<span className="text-gray-300">Submitting answers...</span>
							</div>
						</motion.div>
					)}
				</motion.div>
			</div>

			{/* Keyboard hint overlay */}
			<KeyboardHint />
		</>
	);
}
