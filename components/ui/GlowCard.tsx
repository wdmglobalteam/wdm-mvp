/**
 * --- filename: components/ui/GlowCard.tsx ---
 * Phase: 5
 * Status: New
 * Purpose: Reusable glowing card component with glassmorphism
 */

'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface GlowCardProps {
	children: ReactNode;
	className?: string;
	glowColor?: 'green' | 'cyan' | 'purple' | 'blue';
	hover?: boolean;
	onClick?: () => void;
}

const glowColors = {
	green: 'rgba(0, 255, 159, 0.3)',
	cyan: 'rgba(57, 230, 255, 0.3)',
	purple: 'rgba(168, 85, 247, 0.3)',
	blue: 'rgba(59, 130, 246, 0.3)',
};

export function GlowCard({
	children,
	className,
	glowColor = 'green',
	hover = true,
	onClick,
}: GlowCardProps) {
	return (
		<motion.div
			onClick={onClick}
			whileHover={hover ? { y: -4, scale: 1.01 } : undefined}
			whileTap={onClick ? { scale: 0.98 } : undefined}
			className={cn(
				'relative rounded-2xl border border-gray-800/50 overflow-hidden',
				'bg-gradient-to-br from-gray-900/90 to-gray-950/90',
				'backdrop-blur-sm transition-all duration-300',
				onClick && 'cursor-pointer',
				className
			)}
			style={{
				boxShadow: hover
					? `0 0 40px ${glowColors[glowColor]}, 0 8px 32px rgba(0, 0, 0, 0.4)`
					: '0 8px 32px rgba(0, 0, 0, 0.4)',
			}}
		>
			{/* Glow effect on hover */}
			{hover && (
				<motion.div
					className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
					style={{
						background: `radial-gradient(circle at 50% 0%, ${glowColors[glowColor]} 0%, transparent 60%)`,
					}}
				/>
			)}

			{/* Gradient border effect */}
			<div
				className="absolute inset-0 opacity-20 pointer-events-none"
				style={{
					background: `linear-gradient(145deg, ${glowColors[glowColor]} 0%, transparent 50%)`,
				}}
			/>

			{/* Content */}
			<div className="relative z-10">{children}</div>
		</motion.div>
	);
}