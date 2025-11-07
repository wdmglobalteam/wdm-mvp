/**
 * --- filename: components/checkpoint/KeyboardHint.tsx ---
 * Phase: 8
 * Status: New
 * Purpose: Keyboard shortcut overlay (dismissible)
 */

'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Keyboard } from 'lucide-react';

interface KeyboardHintProps {
	onDismiss?: () => void;
}

export default function KeyboardHint({ onDismiss }: KeyboardHintProps) {
	const [show, setShow] = useState(false);

	useEffect(() => {
		// Show hint after 2 seconds (first time only)
		const hasSeenHint = localStorage.getItem('checkpointKeyboardHintSeen');

		if (!hasSeenHint) {
			const timer = setTimeout(() => {
				setShow(true);
			}, 2000);

			return () => clearTimeout(timer);
		}
	}, []);

	const handleDismiss = () => {
		setShow(false);
		localStorage.setItem('checkpointKeyboardHintSeen', 'true');
		onDismiss?.();
	};

	return (
		<AnimatePresence>
			{show && (
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0, y: 20 }}
					className="fixed bottom-6 right-6 z-50 max-w-sm"
				>
					<div className="bg-gradient-to-br from-gray-800 to-gray-900 border-2 border-gray-700 rounded-xl p-4 shadow-2xl">
						{/* Header */}
						<div className="flex items-center justify-between mb-3">
							<div className="flex items-center gap-2">
								<Keyboard className="w-5 h-5 text-green-400" />
								<span className="font-semibold text-white">Keyboard Shortcuts</span>
							</div>
							<button
								onClick={handleDismiss}
								className="p-1 rounded-lg hover:bg-gray-700 transition-colors"
								aria-label="Dismiss hint"
							>
								<X className="w-4 h-4 text-gray-400" />
							</button>
						</div>

						{/* Shortcuts list */}
						<div className="space-y-2 text-sm">
							<div className="flex items-center justify-between">
								<span className="text-gray-400">Select option</span>
								<div className="flex gap-1">
									<kbd className="px-2 py-1 bg-gray-700 border border-gray-600 rounded text-gray-200 font-mono text-xs">
										1-4
									</kbd>
									<span className="text-gray-600">or</span>
									<kbd className="px-2 py-1 bg-gray-700 border border-gray-600 rounded text-gray-200 font-mono text-xs">
										A-D
									</kbd>
								</div>
							</div>

							<div className="flex items-center justify-between">
								<span className="text-gray-400">Lock in answer</span>
								<kbd className="px-2 py-1 bg-gray-700 border border-gray-600 rounded text-gray-200 font-mono text-xs">
									Enter
								</kbd>
							</div>

							<div className="flex items-center justify-between">
								<span className="text-gray-400">Close</span>
								<kbd className="px-2 py-1 bg-gray-700 border border-gray-600 rounded text-gray-200 font-mono text-xs">
									Esc
								</kbd>
							</div>
						</div>

						{/* Auto-dismiss timer */}
						<motion.div
							className="mt-3 h-1 bg-gray-700 rounded-full overflow-hidden"
							initial={{ width: '100%' }}
						>
							<motion.div
								className="h-full bg-green-600"
								initial={{ width: '100%' }}
								animate={{ width: '0%' }}
								transition={{ duration: 5, ease: 'linear' }}
								onAnimationComplete={handleDismiss}
							/>
						</motion.div>
					</div>
				</motion.div>
			)}
		</AnimatePresence>
	);
}