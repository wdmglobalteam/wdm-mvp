/**
 * --- filename: components/checkpoint/TimerDisplay.tsx ---
 * Phase: 8
 * Status: New
 * Purpose: Animated countdown timer with color-coded zones
 */

'use client';

import { motion } from 'framer-motion';
import { Clock, AlertTriangle } from 'lucide-react';
import type { TimerStatus } from '@/lib/hooks/useCheckpointTimer';

interface TimerDisplayProps {
	timeLeft: number;
	status: TimerStatus;
	progress: number;
}

export default function TimerDisplay({ timeLeft, status, progress }: TimerDisplayProps) {
	const statusConfig = {
		safe: {
			color: 'text-green-400',
			bgColor: 'bg-green-600',
			borderColor: 'border-green-500',
			glowColor: 'shadow-green-500/50',
			pulseSpeed: 2,
		},
		warning: {
			color: 'text-yellow-400',
			bgColor: 'bg-yellow-600',
			borderColor: 'border-yellow-500',
			glowColor: 'shadow-yellow-500/50',
			pulseSpeed: 1.5,
		},
		critical: {
			color: 'text-red-400',
			bgColor: 'bg-red-600',
			borderColor: 'border-red-500',
			glowColor: 'shadow-red-500/50',
			pulseSpeed: 0.8,
		},
	};

	const config = statusConfig[status];

	return (
		<div className="flex items-center justify-center gap-4">
			{/* Icon (shows warning when critical) */}
			<motion.div
				animate={
					status === 'critical'
						? {
								scale: [1, 1.2, 1],
								rotate: [0, -10, 10, -10, 0],
							}
						: {}
				}
				transition={{
					duration: config.pulseSpeed,
					repeat: status === 'critical' ? Infinity : 0,
				}}
			>
				{status === 'critical' ? (
					<AlertTriangle className={`w-6 h-6 md:w-8 md:h-8 ${config.color}`} />
				) : (
					<Clock className={`w-6 h-6 md:w-8 md:h-8 ${config.color}`} />
				)}
			</motion.div>

			{/* Timer circle */}
			<div className="relative">
				{/* Background circle */}
				<div
					className={`w-16 h-16 md:w-20 md:h-20 rounded-full border-4 ${config.borderColor} bg-gray-900 flex items-center justify-center`}
				>
					{/* Animated time text */}
					<motion.div
						key={timeLeft}
						initial={{ scale: 1.2, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						transition={{ duration: 0.2 }}
						className={`text-2xl md:text-3xl font-bold ${config.color}`}
					>
						{timeLeft}
					</motion.div>
				</div>

				{/* Circular progress indicator */}
				<svg className="absolute inset-0 w-full h-full -rotate-90">
					<circle
						cx="50%"
						cy="50%"
						r="36"
						fill="none"
						stroke="currentColor"
						strokeWidth="4"
						className={config.color}
						strokeDasharray={`${(progress / 100) * 226} 226`}
						strokeLinecap="round"
						style={{
							transition: 'stroke-dasharray 0.5s ease',
						}}
					/>
				</svg>

				{/* Pulsing glow effect */}
				<motion.div
					className={`absolute inset-0 rounded-full ${config.bgColor} opacity-20 blur-xl`}
					animate={{
						scale: [1, 1.3, 1],
						opacity: [0.2, 0.4, 0.2],
					}}
					transition={{
						duration: config.pulseSpeed,
						repeat: Infinity,
					}}
				/>
			</div>

			{/* "seconds" label */}
			<span className="text-sm md:text-base text-gray-400 hidden sm:inline">
				second{timeLeft !== 1 ? 's' : ''}
			</span>
		</div>
	);
}