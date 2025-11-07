/**
 * --- filename: components/LoadingIndicator.tsx ---
 * Phase: 3
 * Status: New
 * Purpose: Global loading bar for navigation (NProgress-style)
 */

'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

export default function LoadingIndicator() {
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const [loading, setLoading] = useState(false);
	const [progress, setProgress] = useState(0);

	useEffect(() => {
		// Reset loading state on route change
		setLoading(false);
		setProgress(0);
	}, [pathname, searchParams]);

	useEffect(() => {
		// Simulate progress bar movement
		if (loading) {
			const interval = setInterval(() => {
				setProgress((prev) => {
					if (prev >= 90) return prev;
					return prev + Math.random() * 10;
				});
			}, 200);

			return () => clearInterval(interval);
		}
	}, [loading]);

	// Listen to navigation start/end via custom events
	useEffect(() => {
		const handleStart = () => {
			setLoading(true);
			setProgress(10);
		};

		const handleComplete = () => {
			setProgress(100);
			setTimeout(() => {
				setLoading(false);
				setProgress(0);
			}, 200);
		};

		// These events need to be dispatched by navigation components
		window.addEventListener('navigationStart', handleStart);
		window.addEventListener('navigationComplete', handleComplete);

		return () => {
			window.removeEventListener('navigationStart', handleStart);
			window.removeEventListener('navigationComplete', handleComplete);
		};
	}, []);

	return (
		<AnimatePresence>
			{loading && (
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					className="fixed top-0 left-0 right-0 z-[9999] h-1"
				>
					<motion.div
						className="h-full bg-gradient-to-r from-[#00ff9f] via-[#39e6ff] to-[#00ff9f]"
						style={{
							width: `${progress}%`,
							boxShadow: '0 0 10px rgba(0, 255, 159, 0.5)',
						}}
						initial={{ width: '0%' }}
						animate={{ width: `${progress}%` }}
						transition={{ duration: 0.2 }}
					/>
				</motion.div>
			)}
		</AnimatePresence>
	);
}