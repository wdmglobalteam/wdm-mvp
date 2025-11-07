/**
 * --- filename: components/ui/BottomSheet.tsx ---
 * Phase: 6
 * Status: New
 * Purpose: Mobile menu drawer (slides up from bottom)
 */

'use client';

import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect } from 'react';

interface BottomSheetProps {
	isOpen: boolean;
	onClose: () => void;
	children: React.ReactNode;
	title?: string;
}

export default function BottomSheet({ isOpen, onClose, children, title }: BottomSheetProps) {
	// Prevent body scroll when open
	useEffect(() => {
		if (isOpen) {
			document.body.style.overflow = 'hidden';
		} else {
			document.body.style.overflow = 'unset';
		}
		return () => {
			document.body.style.overflow = 'unset';
		};
	}, [isOpen]);

	const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
		// Close if dragged down more than 100px
		if (info.offset.y > 100) {
			onClose();
		}
	};

	return (
		<AnimatePresence>
			{isOpen && (
				<>
					{/* Backdrop */}
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={onClose}
						className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
					/>

					{/* Sheet */}
					<motion.div
						initial={{ y: '100%' }}
						animate={{ y: 0 }}
						exit={{ y: '100%' }}
						drag="y"
						dragConstraints={{ top: 0, bottom: 0 }}
						dragElastic={{ top: 0, bottom: 0.5 }}
						onDragEnd={handleDragEnd}
						transition={{ type: 'spring', damping: 30, stiffness: 300 }}
						className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900 rounded-t-3xl shadow-2xl max-h-[90vh] overflow-hidden"
					>
						{/* Drag handle */}
						<div className="flex justify-center py-3 cursor-grab active:cursor-grabbing">
							<div className="w-12 h-1.5 bg-gray-700 rounded-full" />
						</div>

						{/* Header */}
						{title && (
							<div className="flex items-center justify-between px-6 pb-4 border-b border-gray-800">
								<h2 className="text-xl font-bold text-white">{title}</h2>
								<button
									onClick={onClose}
									className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
								>
									<X className="w-5 h-5 text-gray-400" />
								</button>
							</div>
						)}

						{/* Content */}
						<div className="overflow-y-auto max-h-[calc(90vh-80px)] px-6 py-4">
							{children}
						</div>
					</motion.div>
				</>
			)}
		</AnimatePresence>
	);
}