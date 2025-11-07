/**
 * --- filename: components/ui/Spinner.tsx ---
 * Phase: 3
 * Status: New
 * Purpose: Reusable animated spinner component
 */

'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface SpinnerProps {
	size?: 'sm' | 'md' | 'lg' | 'xl';
	className?: string;
	color?: 'green' | 'cyan' | 'white' | 'gray';
}

const sizeMap = {
	sm: 'w-4 h-4',
	md: 'w-6 h-6',
	lg: 'w-8 h-8',
	xl: 'w-12 h-12',
};

const colorMap = {
	green: 'border-[#00ff9f]',
	cyan: 'border-[#39e6ff]',
	white: 'border-white',
	gray: 'border-gray-400',
};

export function Spinner({ size = 'md', className, color = 'green' }: SpinnerProps) {
	return (
		<motion.div
			className={cn(
				'rounded-full border-2 border-t-transparent',
				sizeMap[size],
				colorMap[color],
				className
			)}
			animate={{ rotate: 360 }}
			transition={{
				duration: 0.8,
				repeat: Infinity,
				ease: 'linear',
			}}
		/>
	);
}

export function SpinnerWithText({
	text = 'Loading...',
	size = 'md',
}: {
	text?: string;
	size?: 'sm' | 'md' | 'lg';
}) {
	return (
		<div className="flex flex-col items-center justify-center gap-4">
			<Spinner size={size === 'sm' ? 'md' : size === 'md' ? 'lg' : 'xl'} />
			<p className="text-gray-400 text-sm animate-pulse">{text}</p>
		</div>
	);
}