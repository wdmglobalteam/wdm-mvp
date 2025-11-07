/**
 * --- filename: components/lessons/LessonRenderer.tsx ---
 * Phase: 7
 * Status: Modified
 * Changes: Integrated new components (ProgressBar, LessonHeader, DragDropZone, DraggableItem, FeedbackPanel)
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
	DndContext,
	DragEndEvent,
	useSensor,
	useSensors,
	PointerSensor,
	KeyboardSensor,
	TouchSensor,
} from '@dnd-kit/core';
import type { InteractivityJson } from '@/types/lesson';
import type { Arrangement } from '@/types/grading';
import Celebration from './Celebration';
import ProgressBar from './ProgressBar';
import LessonHeader from './LessonHeader';
import DragDropZone from './DragDropZone';
import DraggableItem from './DraggableItem';
import FeedbackPanel from './FeedbackPanel';
import { useIsMobile } from '@/lib/hooks/useMediaQuery';

interface LessonRendererProps {
	lessonId: string;
	currentModuleId?: string;
	interactivityJson: InteractivityJson;
	moduleName: string;
	lessonTitle: string;
	lessonIndex: number;
	initialMasteryPercent?: number;
}

export default function LessonRenderer({
	lessonId,
	currentModuleId,
	interactivityJson,
	moduleName,
	lessonTitle,
	lessonIndex,
	initialMasteryPercent,
}: LessonRendererProps) {
	const router = useRouter();
	const isMobile = useIsMobile();
	const [arrangement, setArrangement] = useState<Arrangement>([]);
	const [isChecking, setIsChecking] = useState(false);
	const [result, setResult] = useState<{
		passed: boolean;
		mastery_percent: number;
		attempts: number;
		nextTarget?: { type: string; id: string; moduleId?: string };
	} | null>(null);
	const [showCelebration, setShowCelebration] = useState(false);
	const [showTips, setShowTips] = useState(false);
	const [hasChanged, setHasChanged] = useState(false);

	const sensors = useSensors(
		useSensor(PointerSensor),
		useSensor(KeyboardSensor),
		useSensor(TouchSensor, {
			activationConstraint: {
				delay: 250,
				tolerance: 5,
			},
		})
	);

	const placedDraggableIds = new Set(arrangement.map((a) => a.draggableId));
	const totalItems = interactivityJson.placeholders.length;
	const placedItems = arrangement.length;

	const handleDragEnd = (event: DragEndEvent) => {
		const { active, over } = event;
		if (!over) return;

		const draggableId = String(active.id);
		const placeholderId = String(over.id);

		// Ensure single placement per draggable
		const newArrangement = arrangement.filter((a) => a.draggableId !== draggableId);

		const draggable = interactivityJson.draggables.find((d) => d.id === draggableId);
		if (draggable) {
			newArrangement.push({
				placeholderId,
				draggableId,
				payload: draggable.payload,
			});
		}

		setArrangement(newArrangement);
		setHasChanged(true);
	};

	const handleCheck = async () => {
		setIsChecking(true);
		try {
			const res = await fetch('/api/lesson/check', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ lessonId, arrangement }),
			});

			const data = await res.json();

			if (!res.ok) throw new Error(data.error || 'Check failed');

			setResult(data);
			if (data.passed) {
				setShowCelebration(true);
			} else {
				if (data.attempts >= 2) setShowTips(true);
			}
		} catch (err) {
			console.error('Check error', err);
			alert('Failed to check answers — try again.');
		} finally {
			setIsChecking(false);
		}
	};

	const handleNext = () => {
		if (!result?.nextTarget) {
			router.push('/dashboard');
			return;
		}

		const nt = result.nextTarget;

		if (nt.type === 'lesson') {
			const moduleToUse = nt.moduleId ?? currentModuleId;
			if (!moduleToUse) {
				router.push('/dashboard');
				return;
			}
			router.push(`/module/${moduleToUse}/lesson/${nt.id}`);
			return;
		}

		router.push('/dashboard');
	};

	const handleTryAgain = () => {
		setResult(null);
		setShowCelebration(false);
		setArrangement([]);
		setHasChanged(false);
	};

	return (
		<>
			{/* Top Progress Bar */}
			<ProgressBar
				currentStep={placedItems}
				totalSteps={totalItems}
				percentage={Math.round((placedItems / totalItems) * 100)}
			/>

			{/* Lesson Header */}
			<LessonHeader
				moduleName={moduleName}
				lessonTitle={lessonTitle}
				lessonIndex={lessonIndex}
				moduleId={currentModuleId ?? ''}
				masteryPercent={result?.mastery_percent ?? initialMasteryPercent}
			/>

			<div className="max-w-4xl mx-auto">
				{/* Lesson explanation */}
				<div className="mb-6 md:mb-8 p-4 md:p-6 bg-gray-900 border border-gray-800 rounded-lg">
					<h2 className="text-xl md:text-2xl font-bold mb-3">{interactivityJson.title}</h2>
					<div
						className="text-sm md:text-base text-gray-300 prose prose-invert max-w-none"
						dangerouslySetInnerHTML={{ __html: interactivityJson.explanation }}
					/>
				</div>

				{/* Drag-drop area */}
				<DndContext sensors={sensors} onDragEnd={handleDragEnd}>
					<div className="mb-6 md:mb-8 p-4 md:p-6 bg-gray-950 border border-gray-800 rounded-lg">
						<h3 className="text-base md:text-lg font-semibold mb-4 text-gray-300">
							Code Editor
						</h3>
						<div className="space-y-2 md:space-y-3">
							{interactivityJson.placeholders
								.slice()
								.sort((a, b) => a.slotIndex - b.slotIndex)
								.map((placeholder, idx) => {
									const placedItem = arrangement.find((a) => a.placeholderId === placeholder.id);
									const draggable = placedItem
										? interactivityJson.draggables.find((d) => d.id === placedItem.draggableId)
										: undefined;

									return (
										<DragDropZone
											key={placeholder.id}
											placeholder={placeholder}
											placedItem={draggable}
											index={idx}
										/>
									);
								})}
						</div>
					</div>

					{/* Draggables pool */}
					<div className="mb-6 md:mb-8">
						<h3 className="text-base md:text-lg font-semibold mb-3 text-gray-300">
							Available Code Blocks
						</h3>
						<div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'grid-cols-2 md:grid-cols-3 gap-4'}`}>
							{interactivityJson.draggables.map((draggable, idx) => (
								<DraggableItem
									key={draggable.id}
									draggable={draggable}
									isPlaced={placedDraggableIds.has(draggable.id)}
									index={idx}
								/>
							))}
						</div>
					</div>
				</DndContext>

				{/* Tips panel */}
				{showTips && interactivityJson.tips.length > 0 && (
					<div className="mb-6 md:mb-8 p-4 bg-blue-950/50 border border-blue-800 rounded-lg">
						<button
							onClick={() => setShowTips(!showTips)}
							className="text-blue-400 font-semibold mb-2 text-sm md:text-base hover:text-blue-300 transition-colors"
						>
							💡 Hints {showTips ? '(Hide)' : '(Show)'}
						</button>
						<ul className="list-disc list-inside space-y-1 text-sm md:text-base text-gray-300">
							{interactivityJson.tips.map((tip, i) => (
								<li key={i}>{tip}</li>
							))}
						</ul>
					</div>
				)}

				{/* Check button */}
				{!result && (
					<div className="flex justify-center mb-20">
						<button
							onClick={handleCheck}
							disabled={!hasChanged || isChecking || arrangement.length === 0}
							className="px-8 py-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors min-h-[56px] min-w-[200px]"
						>
							{isChecking ? 'Checking...' : 'Check My Solution'}
						</button>
					</div>
				)}
			</div>

			{/* Feedback Panel (replaces inline result) */}
			<FeedbackPanel
				show={!!result && !showCelebration}
				passed={result?.passed ?? false}
				masteryPercent={result?.mastery_percent ?? 0}
				attempts={result?.attempts ?? 0}
				onTryAgain={handleTryAgain}
				onContinue={handleNext}
			/>

			{/* Celebration overlay */}
			{showCelebration && result?.passed && (
				<Celebration variant="success" onComplete={() => setShowCelebration(false)} onNext={handleNext} />
			)}
		</>
	);
}