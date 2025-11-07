/**
 * --- filename: components/lessons/ProgressBar.tsx ---
 * Phase: 7
 * Status: New
 * Purpose: Animated top progress bar for lesson completion tracking
 */

'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface ProgressBarProps {
	currentStep: number;
	totalSteps: number;
	percentage?: number;
	label?: string;
}

export default function ProgressBar({
	currentStep,
	totalSteps,
	percentage,
	label,
}: ProgressBarProps) {
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	const calculatedPercentage = percentage ?? Math.round((currentStep / totalSteps) * 100);
	const displayLabel = label ?? `${currentStep} of ${totalSteps} items placed`;

	return (
		<div className="fixed top-0 left-0 right-0 z-50 bg-gray-950/95 backdrop-blur-sm border-b border-gray-800">
			<div className="container mx-auto px-4 py-3">
				<div className="flex items-center justify-between mb-2">
					<span className="text-xs md:text-sm text-gray-400">{displayLabel}</span>
					<span className="text-xs md:text-sm font-semibold text-green-400">
						{calculatedPercentage}%
					</span>
				</div>

				<div className="relative h-2 bg-gray-800 rounded-full overflow-hidden">
					{/* Animated gradient progress */}
					<motion.div
						className="absolute inset-y-0 left-0 rounded-full"
						style={{
							background:
								'linear-gradient(90deg, #00ff9f 0%, #39e6ff 50%, #00ff9f 100%)',
							backgroundSize: '200% 100%',
						}}
						initial={{ width: 0 }}
						animate={{
							width: mounted ? `${calculatedPercentage}%` : 0,
							backgroundPosition: ['0% 0%', '100% 0%'],
						}}
						transition={{
							width: { duration: 0.5, ease: 'easeOut' },
							backgroundPosition: {
								duration: 2,
								repeat: Infinity,
								ease: 'linear',
							},
						}}
					/>

					{/* Glow effect */}
					<motion.div
						className="absolute inset-y-0 left-0 rounded-full blur-sm opacity-50"
						style={{
							background:
								'linear-gradient(90deg, #00ff9f 0%, #39e6ff 50%, #00ff9f 100%)',
						}}
						initial={{ width: 0 }}
						animate={{ width: mounted ? `${calculatedPercentage}%` : 0 }}
						transition={{ duration: 0.5, ease: 'easeOut' }}
					/>
				</div>
			</div>
		</div>
	);
}