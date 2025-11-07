/**
 * --- filename: components/ui/LoadingButton.tsx ---
 * Perfect merge: Your clean UI + Claude's smooth transitions + Fixed shimmer
 */

'use client';

import { forwardRef } from 'react';
import { motion, AnimatePresence, HTMLMotionProps } from 'framer-motion';

interface LoadingButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
	loading?: boolean;
	loadingText?: string;
	children: React.ReactNode;
	variant?: 'primary' | 'outline';
	size?: 'sm' | 'md' | 'lg';
}

export const LoadingButton = forwardRef<HTMLButtonElement, LoadingButtonProps>(
	(
		{
			loading = false,
			loadingText = 'Loading...',
			children,
			variant = 'primary',
			size = 'md',
			className = '',
			disabled,
			type = 'button',
			...props
		},
		ref
	) => {
		const sizeClasses = {
			sm: 'px-3 py-1.5 text-sm',
			md: 'px-4 py-2',
			lg: 'px-6 py-3',
		};

		const variantClasses = {
			primary:
				'bg-gradient-to-r from-[#00ff9f] to-[#39e6ff] text-black font-semibold hover:shadow-lg hover:shadow-[#00ff9f]/25',
			outline:
				'border border-[#39e6ff]/50 text-[#39e6ff] hover:bg-[#39e6ff]/10 hover:border-[#39e6ff]',
		};

		const isDisabled = disabled || loading;

		return (
			<motion.button
				ref={ref}
				type={type}
				disabled={isDisabled}
				whileTap={{ scale: loading ? 1 : 0.98 }}
				whileHover={{ scale: loading ? 1 : 1.02 }}
				className={`
					relative overflow-hidden rounded-lg
					transition-all duration-200
					disabled:opacity-50 disabled:cursor-not-allowed
					${sizeClasses[size]}
					${variantClasses[variant]}
					${className}
				`}
				{...props}
			>
				{/* Shimmer effect - only on hover when not loading */}
				{!loading && variant === 'primary' && (
					<motion.div
						className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none"
						initial={{ x: '-100%' }}
						whileHover={{ x: '100%' }}
						transition={{ duration: 0.6, ease: 'easeInOut' }}
					/>
				)}

				{/* Button content with smooth transitions */}
				<AnimatePresence mode="wait">
					{loading ? (
						<motion.span
							key="loading"
							initial={{ opacity: 0, y: 5 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -5 }}
							transition={{ duration: 0.15 }}
							className="relative flex items-center justify-center gap-2"
						>
							{/* Spinner */}
							<svg
								className="animate-spin h-4 w-4"
								xmlns="http://www.w3.org/2000/svg"
								fill="none"
								viewBox="0 0 24 24"
							>
								<circle
									className="opacity-25"
									cx="12"
									cy="12"
									r="10"
									stroke="currentColor"
									strokeWidth="4"
								/>
								<path
									className="opacity-75"
									fill="currentColor"
									d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
								/>
							</svg>
							{loadingText}
						</motion.span>
					) : (
						<motion.span
							key="content"
							initial={{ opacity: 0, y: 5 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -5 }}
							transition={{ duration: 0.15 }}
							className="relative flex items-center justify-center gap-2"
						>
							{children}
						</motion.span>
					)}
				</AnimatePresence>
			</motion.button>
		);
	}
);

LoadingButton.displayName = 'LoadingButton';