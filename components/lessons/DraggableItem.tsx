/**
 * --- filename: components/lessons/DraggableItem.tsx ---
 * Phase: 7
 * Status: New
 * Purpose: Enhanced draggable card with better UX
 */

'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { GripVertical } from 'lucide-react';
import type { Draggable } from '@/types/lesson';

interface DraggableItemProps {
	draggable: Draggable;
	isPlaced: boolean;
	index: number;
}

export default function DraggableItem({
	draggable,
	isPlaced,
	index,
}: DraggableItemProps) {
	const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
		id: draggable.id,
		disabled: isPlaced,
	});

	const style = {
		transform: CSS.Translate.toString(transform),
	};

	return (
		<motion.div
			ref={setNodeRef}
			style={style}
			{...listeners}
			{...attributes}
			initial={{ opacity: 0, scale: 0.9 }}
			animate={{ opacity: 1, scale: 1 }}
			transition={{ duration: 0.2, delay: index * 0.05 }}
			className={`
				group relative px-4 py-3 rounded-lg border-2 transition-all duration-200
				min-h-[48px] flex items-center gap-2 touch-manipulation
				${
					isPlaced
						? 'bg-gray-900 border-gray-800 opacity-40 cursor-not-allowed'
						: isDragging
							? 'bg-gray-700 border-green-500 opacity-50 shadow-lg shadow-green-500/30 scale-105 rotate-2'
							: 'bg-gray-800 border-gray-700 hover:border-green-500 hover:bg-gray-750 cursor-grab active:cursor-grabbing active:scale-95'
				}
			`}
		>
			{/* Grip indicator */}
			<div
				className={`
				flex-shrink-0 transition-colors
				${isPlaced ? 'text-gray-700' : 'text-gray-600 group-hover:text-green-500'}
			`}
			>
				<GripVertical className="w-4 h-4" />
			</div>

			{/* Code label */}
			<code
				className={`
				flex-1 text-sm font-mono transition-colors
				${isPlaced ? 'text-gray-600' : 'text-gray-200 group-hover:text-green-400'}
			`}
			>
				{draggable.label}
			</code>

			{/* Placed indicator */}
			{isPlaced && (
				<motion.div
					initial={{ scale: 0 }}
					animate={{ scale: 1 }}
					className="flex-shrink-0 w-5 h-5 rounded-full bg-green-900 border border-green-700 flex items-center justify-center"
				>
					<span className="text-[10px] text-green-400">✓</span>
				</motion.div>
			)}

			{/* Drag hint (only on touch devices) */}
			{!isPlaced && !isDragging && (
				<div className="md:hidden absolute -top-2 -right-2 w-6 h-6 rounded-full bg-green-600 flex items-center justify-center animate-bounce">
					<span className="text-[10px] text-white">↕</span>
				</div>
			)}

			{/* Glow effect on hover */}
			{!isPlaced && (
				<div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
					<div className="absolute inset-0 rounded-lg bg-gradient-to-r from-green-500/10 via-transparent to-green-500/10" />
				</div>
			)}
		</motion.div>
	);
}