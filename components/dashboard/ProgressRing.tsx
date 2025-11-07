/**
 * --- filename: components/dashboard/ProgressRing.tsx ---
 * Phase: 5
 * Status: New
 * Purpose: Circular progress indicator with animation
 */

'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface ProgressRingProps {
	progress: number; // 0-100
	size?: number;
	strokeWidth?: number;
	color?: string;
	label?: string;
}

export default function ProgressRing({
	progress,
	size = 120,
	strokeWidth = 8,
	color = '#00ff9f',
	label,
}: ProgressRingProps) {
	const [animatedProgress, setAnimatedProgress] = useState(0);

	useEffect(() => {
		const timer = setTimeout(() => {
			setAnimatedProgress(progress);
		}, 100);
		return () => clearTimeout(timer);
	}, [progress]);

	const radius = (size - strokeWidth) / 2;
	const circumference = 2 * Math.PI * radius;
	const offset = circumference - (animatedProgress / 100) * circumference;

	return (
		<div className="relative inline-flex items-center justify-center">
			<svg width={size} height={size} className="transform -rotate-90">
				{/* Background circle */}
				<circle
					cx={size / 2}
					cy={size / 2}
					r={radius}
					fill="none"
					stroke="rgba(255, 255, 255, 0.1)"
					strokeWidth={strokeWidth}
				/>

				{/* Progress circle */}
				<motion.circle
					cx={size / 2}
					cy={size / 2}
					r={radius}
					fill="none"
					stroke={color}
					strokeWidth={strokeWidth}
					strokeLinecap="round"
					initial={{ strokeDashoffset: circumference }}
					animate={{ strokeDashoffset: offset }}
					transition={{ duration: 1, ease: 'easeInOut' }}
					style={{
						strokeDasharray: circumference,
						filter: `drop-shadow(0 0 8px ${color})`,
					}}
				/>
			</svg>

			{/* Center text */}
			<div className="absolute inset-0 flex flex-col items-center justify-center">
				<motion.span
					initial={{ opacity: 0, scale: 0.5 }}
					animate={{ opacity: 1, scale: 1 }}
					transition={{ delay: 0.5, duration: 0.3 }}
					className="text-2xl font-bold"
					style={{ color }}
				>
					{Math.round(animatedProgress)}%
				</motion.span>
				{label && <span className="text-xs text-gray-500 mt-1">{label}</span>}
			</div>
		</div>
	);
}