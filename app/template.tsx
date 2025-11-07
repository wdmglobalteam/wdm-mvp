/**
 * --- filename: app/template.tsx ---
 * Phase: 3
 * Status: New
 * Purpose: Page transition wrapper for smooth animations
 */

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';

export default function Template({ children }: { children: React.ReactNode }) {
	const pathname = usePathname();

	return (
		<AnimatePresence mode="wait">
			<motion.div
				key={pathname}
				initial={{ opacity: 0, y: 10 }}
				animate={{ opacity: 1, y: 0 }}
				exit={{ opacity: 0, y: -10 }}
				transition={{ duration: 0.2, ease: 'easeInOut' }}
			>
				{children}
			</motion.div>
		</AnimatePresence>
	);
}