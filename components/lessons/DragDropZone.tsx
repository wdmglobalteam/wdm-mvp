/**
 * --- filename: components/lessons/DragDropZone.tsx ---
 * Phase: 7
 * Status: New
 * Purpose: Enhanced drop zone with clear visual feedback
 */

'use client';

import { useDroppable } from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import type { Placeholder, Draggable } from '@/types/lesson';

interface DragDropZoneProps {
	placeholder: Placeholder;
	placedItem?: Draggable;
	index: number;
}

export default function DragDropZone({
	placeholder,
	placedItem,
	index,
}: DragDropZoneProps) {
	const { setNodeRef, isOver } = useDroppable({ id: placeholder.id });

	const indentStyle = {
		paddingLeft: `${placeholder.indentLevel * 16}px`,
	};

	return (
		<motion.div
			ref={setNodeRef}
			style={indentStyle}
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.3, delay: index * 0.05 }}
			className={`
				relative min-h-[56px] md:min-h-[52px] px-4 py-3 rounded-lg
				border-2 transition-all duration-200 touch-manipulation
				${
					isOver
						? 'border-green-500 bg-green-950/30 shadow-lg shadow-green-500/20'
						: placedItem
							? 'border-gray-700 bg-gray-800'
							: 'border-dashed border-gray-700 bg-gray-900/50'
				}
			`}
		>
			{/* Slot number indicator */}
			<div className="absolute -left-2 -top-2 w-5 h-5 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-[10px] text-gray-400">
				{placeholder.slotIndex + 1}
			</div>

			{/* Glow effect on hover */}
			<AnimatePresence>
				{isOver && (
					<motion.div
						className="absolute inset-0 rounded-lg bg-gradient-to-r from-green-500/10 via-green-400/20 to-green-500/10"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.2 }}
					/>
				)}
			</AnimatePresence>

			{/* Content */}
			<div className="relative z-10 flex items-center font-mono text-sm">
				{placedItem ? (
					<motion.code
						initial={{ opacity: 0, scale: 0.95 }}
						animate={{ opacity: 1, scale: 1 }}
						transition={{ duration: 0.2 }}
						className="text-green-400"
					>
						{placedItem.label}
					</motion.code>
				) : (
					<span className="text-gray-500 text-xs md:text-sm flex items-center gap-2">
						<span className="hidden md:inline">↓</span>
						Drop code here...
					</span>
				)}
			</div>

			{/* Accepted types hint (if specified) */}
			{!placedItem && placeholder.acceptTypes && placeholder.acceptTypes.length > 0 && (
				<div className="mt-1 text-[10px] text-gray-600">
					Accepts: {placeholder.acceptTypes.join(', ')}
				</div>
			)}
		</motion.div>
	);
}