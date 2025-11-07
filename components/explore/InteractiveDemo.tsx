/**
 * --- filename: components/explore/InteractiveDemo.tsx ---
 * Phase: 7
 * Status: Upgraded - Sophisticated demo with neon aesthetics
 * Purpose: Read-only demo lesson with constellation-style UI
 */

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
	DndContext,
	DragEndEvent,
	useSensor,
	useSensors,
	PointerSensor,
	TouchSensor,
} from '@dnd-kit/core';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { CheckCircle2, XCircle, Sparkles } from 'lucide-react';

// Demo lesson data
const demoLesson = {
	title: 'HTML Basics: Building Your First Web Page',
	explanation:
		'<p>Learn the fundamental structure of an HTML document. Drag the tags below to complete a basic web page.</p>',
	placeholders: [
		{ id: 'p1', slotIndex: 0, indentLevel: 0 },
		{ id: 'p2', slotIndex: 1, indentLevel: 1 },
		{ id: 'p3', slotIndex: 2, indentLevel: 1 },
	],
	draggables: [
		{ id: 'd1', label: '<html>', payload: 'html' },
		{ id: 'd2', label: '<head>', payload: 'head' },
		{ id: 'd3', label: '<body>', payload: 'body' },
	],
	correctAnswers: { p1: 'html', p2: 'head', p3: 'body' },
};

function DemoDraggable({ draggable, isPlaced }: { draggable: typeof demoLesson.draggables[0]; isPlaced: boolean }) {
	const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
		id: draggable.id,
		disabled: isPlaced,
	});

	const style = { transform: CSS.Translate.toString(transform) };

	return (
		<motion.div
			ref={setNodeRef}
			style={style}
			{...listeners}
			{...attributes}
			className="relative"
			whileHover={!isPlaced ? { scale: 1.05 } : {}}
		>
			<div
				className={`px-4 py-3 rounded-lg border min-h-[48px] flex items-center font-mono text-sm touch-manipulation transition-all relative overflow-hidden ${
					isPlaced
						? 'bg-[#0d1f4a]/40 border-gray-700/50 opacity-40 cursor-not-allowed'
						: isDragging
							? 'bg-[#00ff9f]/20 border-[#00ff9f] scale-105'
							: 'bg-[#0d1f4a] border-[#00ff9f]/40 hover:border-[#00ff9f] cursor-grab active:cursor-grabbing'
				}`}
			>
				{!isPlaced && !isDragging && (
					<motion.div
						className="absolute inset-0 bg-gradient-to-r from-transparent via-[#00ff9f]/10 to-transparent"
						animate={{ x: ['-100%', '200%'] }}
						transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
					/>
				)}
				<code className={isPlaced ? 'text-gray-600' : 'text-[#00ff9f]'}>
					{draggable.label}
				</code>
				{isDragging && (
					<motion.div
						className="absolute inset-0 border-2 border-[#00ff9f] rounded-lg"
						animate={{ opacity: [0.5, 1, 0.5] }}
						transition={{ duration: 1, repeat: Infinity }}
					/>
				)}
			</div>
		</motion.div>
	);
}

function DemoDropZone({
	placeholder,
	placedItem,
}: {
	placeholder: typeof demoLesson.placeholders[0];
	placedItem?: typeof demoLesson.draggables[0];
}) {
	const { setNodeRef, isOver } = useDroppable({ id: placeholder.id });
	const indentStyle = { paddingLeft: `${placeholder.indentLevel * 16}px` };

	return (
		<motion.div
			ref={setNodeRef}
			style={indentStyle}
			className="relative"
			animate={isOver ? { scale: 1.02 } : { scale: 1 }}
		>
			<div
				className={`min-h-[52px] px-4 py-3 rounded-lg border flex items-center font-mono text-sm transition-all relative overflow-hidden ${
					isOver
						? 'border-[#00ff9f] bg-[#00ff9f]/10 shadow-[0_0_20px_rgba(0,255,159,0.3)]'
						: placedItem
							? 'border-[#00ff9f]/40 bg-[#0d1f4a]'
							: 'border-dashed border-gray-700 bg-[#0d1f4a]/50'
				}`}
			>
				{placedItem ? (
					<>
						<code className="text-[#00ff9f]">{placedItem.label}</code>
						<motion.div
							className="absolute right-2 top-1/2 -translate-y-1/2"
							initial={{ scale: 0, rotate: -180 }}
							animate={{ scale: 1, rotate: 0 }}
							transition={{ type: 'spring', stiffness: 200 }}
						>
							<CheckCircle2 className="w-4 h-4 text-[#00ff9f]" />
						</motion.div>
					</>
				) : (
					<span className="text-gray-600">Drop here...</span>
				)}
				{isOver && (
					<motion.div
						className="absolute inset-0 bg-gradient-to-r from-transparent via-[#00ff9f]/20 to-transparent"
						animate={{ x: ['-100%', '200%'] }}
						transition={{ duration: 1, repeat: Infinity }}
					/>
				)}
			</div>
		</motion.div>
	);
}

export default function InteractiveDemo() {
	const [arrangement, setArrangement] = useState<Array<{ placeholderId: string; draggableId: string }>>([]);
	const [result, setResult] = useState<{ passed: boolean; score: number } | null>(null);

	const sensors = useSensors(
		useSensor(PointerSensor),
		useSensor(TouchSensor, {
			activationConstraint: { delay: 250, tolerance: 5 },
		})
	);

	const placedIds = new Set(arrangement.map((a) => a.draggableId));

	const handleDragEnd = (event: DragEndEvent) => {
		const { active, over } = event;
		if (!over) return;

		const draggableId = String(active.id);
		const placeholderId = String(over.id);

		const newArrangement = arrangement.filter((a) => a.draggableId !== draggableId);
		newArrangement.push({ placeholderId, draggableId });
		setArrangement(newArrangement);
	};

	const handleCheck = () => {
		let correct = 0;
		arrangement.forEach((a) => {
			const draggable = demoLesson.draggables.find((d) => d.id === a.draggableId);
			const expectedPayload = demoLesson.correctAnswers[a.placeholderId as keyof typeof demoLesson.correctAnswers];
			if (draggable?.payload === expectedPayload) {
				correct++;
			}
		});

		const score = Math.round((correct / demoLesson.placeholders.length) * 100);
		setResult({ passed: score === 100, score });
	};

	const handleReset = () => {
		setArrangement([]);
		setResult(null);
	};

	return (
		<motion.div
			initial={{ opacity: 0, y: 30 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true }}
			transition={{ duration: 0.8 }}
			className="max-w-4xl mx-auto relative"
		>
			{/* Floating particles */}
			<div className="absolute inset-0 pointer-events-none">
				{Array.from({ length: 6 }).map((_, i) => (
					<motion.div
						key={i}
						className="absolute w-1 h-1 rounded-full"
						style={{
							left: `${(i * 20 + 10) % 100}%`,
							top: `${(i * 30 + 5) % 100}%`,
							background: i % 2 === 0 ? '#00ff9f' : '#39e6ff',
							boxShadow: `0 0 8px ${i % 2 === 0 ? '#00ff9f' : '#39e6ff'}`,
						}}
						animate={{
							y: [0, -20, 0],
							opacity: [0.2, 0.6, 0.2],
						}}
						transition={{
							duration: 3,
							repeat: Infinity,
							delay: i * 0.5,
						}}
					/>
				))}
			</div>

			{/* Demo badge */}
			<motion.div 
				className="mb-4 inline-block px-4 py-2 bg-[#39e6ff]/10 border border-[#39e6ff]/30 rounded-full text-[#39e6ff] text-sm backdrop-blur-sm relative"
				whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(57,230,255,0.3)' }}
			>
				<Sparkles className="inline w-4 h-4 mr-2" />
				Interactive Demo (No signup required)
			</motion.div>

			{/* Lesson content */}
			<motion.div 
				className="border rounded-2xl p-6 md:p-8 mb-6 relative overflow-hidden backdrop-blur-sm"
				style={{
					backgroundColor: '#0d1f4a',
					borderColor: '#00ff9f40',
				}}
				whileHover={{ boxShadow: '0 0 30px rgba(0,255,159,0.2)' }}
			>
				{/* Ambient glow */}
				<motion.div
					className="absolute inset-0 opacity-30"
					animate={{
						background: [
							'radial-gradient(circle at 20% 50%, rgba(0,255,159,0.1) 0%, transparent 50%)',
							'radial-gradient(circle at 80% 50%, rgba(57,230,255,0.1) 0%, transparent 50%)',
							'radial-gradient(circle at 20% 50%, rgba(0,255,159,0.1) 0%, transparent 50%)',
						],
					}}
					transition={{ duration: 8, repeat: Infinity }}
				/>

				<div className="relative z-10">
					<h3 className="text-2xl mb-4" style={{ color: '#00ff9f' }}>
						{demoLesson.title}
					</h3>
					<div className="text-gray-300 mb-6" dangerouslySetInnerHTML={{ __html: demoLesson.explanation }} />

					<DndContext sensors={sensors} onDragEnd={handleDragEnd}>
						{/* Drop zones */}
						<div 
							className="border rounded-lg p-4 mb-6 relative"
							style={{
								backgroundColor: '#0a1738',
								borderColor: '#00ff9f20',
							}}
						>
							<div className="space-y-3">
								{demoLesson.placeholders.map((placeholder) => {
									const placed = arrangement.find((a) => a.placeholderId === placeholder.id);
									const draggable = placed
										? demoLesson.draggables.find((d) => d.id === placed.draggableId)
										: undefined;
									return <DemoDropZone key={placeholder.id} placeholder={placeholder} placedItem={draggable} />;
								})}
							</div>
						</div>

						{/* Draggables */}
						<div className="mb-6">
							<h4 className="text-sm text-gray-400 mb-3">Available Tags:</h4>
							<div className="grid grid-cols-1 md:grid-cols-3 gap-3">
								{demoLesson.draggables.map((draggable) => (
									<DemoDraggable key={draggable.id} draggable={draggable} isPlaced={placedIds.has(draggable.id)} />
								))}
							</div>
						</div>
					</DndContext>

					{/* Result */}
					<AnimatePresence>
						{result && (
							<motion.div
								initial={{ opacity: 0, y: 20, scale: 0.9 }}
								animate={{ opacity: 1, y: 0, scale: 1 }}
								exit={{ opacity: 0, y: -20, scale: 0.9 }}
								className="mb-6 p-4 rounded-lg border relative overflow-hidden backdrop-blur-sm"
								style={{
									backgroundColor: result.passed ? '#00ff9f20' : '#ff9f0040',
									borderColor: result.passed ? '#00ff9f' : '#ff9f00',
								}}
							>
								<motion.div
									className="absolute inset-0"
									animate={{
										background: result.passed
											? [
												'radial-gradient(circle at 0% 50%, rgba(0,255,159,0.2) 0%, transparent 50%)',
												'radial-gradient(circle at 100% 50%, rgba(0,255,159,0.2) 0%, transparent 50%)',
											]
											: [
												'radial-gradient(circle at 0% 50%, rgba(255,159,0,0.2) 0%, transparent 50%)',
												'radial-gradient(circle at 100% 50%, rgba(255,159,0,0.2) 0%, transparent 50%)',
											],
									}}
									transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
								/>
								<div className="flex items-center gap-3 relative z-10">
									{result.passed ? (
										<motion.div
											initial={{ scale: 0, rotate: -180 }}
											animate={{ scale: 1, rotate: 0 }}
											transition={{ type: 'spring', stiffness: 200 }}
										>
											<CheckCircle2 className="w-6 h-6 text-[#00ff9f]" />
										</motion.div>
									) : (
										<motion.div
											animate={{ rotate: [0, -10, 10, -10, 0] }}
											transition={{ duration: 0.5 }}
										>
											<XCircle className="w-6 h-6 text-[#ff9f00]" />
										</motion.div>
									)}
									<div>
										<p className="font-semibold" style={{ color: result.passed ? '#00ff9f' : '#ff9f00' }}>
											{result.passed ? 'Perfect!' : 'Not quite there...'}
										</p>
										<p className="text-sm text-gray-400">Score: {result.score}%</p>
									</div>
								</div>
							</motion.div>
						)}
					</AnimatePresence>

					{/* Actions */}
					<div className="flex gap-3">
						{!result && (
							<motion.button
								onClick={handleCheck}
								disabled={arrangement.length !== demoLesson.placeholders.length}
								className="flex-1 py-3 rounded-lg transition-all relative overflow-hidden"
								style={{
									backgroundColor: '#00ff9f',
									color: '#0a1738',
								}}
								whileHover={{ 
									scale: arrangement.length === demoLesson.placeholders.length ? 1.02 : 1,
									boxShadow: arrangement.length === demoLesson.placeholders.length ? '0 0 20px rgba(0,255,159,0.5)' : 'none',
								}}
								whileTap={{ scale: 0.98 }}
							>
								<motion.div
									className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
									animate={{ x: ['-100%', '200%'] }}
									transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
								/>
								<span className="relative z-10">Check Answer</span>
							</motion.button>
						)}

						{result && (
							<motion.button
								onClick={handleReset}
								className="flex-1 py-3 rounded-lg transition-all border"
								style={{
									backgroundColor: '#0d1f4a',
									borderColor: '#39e6ff40',
									color: '#39e6ff',
								}}
								whileHover={{ 
									scale: 1.02,
									borderColor: '#39e6ff',
									boxShadow: '0 0 20px rgba(57,230,255,0.3)',
								}}
								whileTap={{ scale: 0.98 }}
							>
								Try Again
							</motion.button>
						)}
					</div>
				</div>
			</motion.div>

			{/* CTA */}
			<motion.div 
				className="text-center p-6 border rounded-lg backdrop-blur-sm relative overflow-hidden"
				style={{
					backgroundColor: '#0d1f4a',
					borderColor: '#00ff9f40',
				}}
				whileHover={{ borderColor: '#00ff9f', boxShadow: '0 0 30px rgba(0,255,159,0.2)' }}
			>
				<p className="text-gray-300 mb-4">
					Like this format? Access <strong className="text-[#00ff9f]">50+ interactive lessons</strong> in our full curriculum.
				</p>
				<motion.button
					onClick={() => (window.location.href = '/auth')}
					className="px-6 py-3 rounded-lg transition-all relative overflow-hidden"
					style={{
						backgroundColor: '#00ff9f',
						color: '#0a1738',
					}}
					whileHover={{ scale: 1.05, boxShadow: '0 0 25px rgba(0,255,159,0.5)' }}
					whileTap={{ scale: 0.95 }}
				>
					<motion.div
						className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
						animate={{ x: ['-100%', '200%'] }}
						transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
					/>
					<span className="relative z-10">Start Learning Free</span>
				</motion.button>
			</motion.div>
		</motion.div>
	);
}
