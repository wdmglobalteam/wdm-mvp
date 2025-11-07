/**
 * --- filename: components/dashboard/ModuleNodeStrip.tsx ---
 * Phase: 5
 * Status: New
 * Purpose: Horizontal node graph for modules with unlock states
 */

'use client';

import { motion } from 'framer-motion';
import { Lock, CheckCircle2, Circle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { PathWithHierarchy } from '@/types/supabase';

interface Module {
	id: string;
	name: string;
	order_index: number;
	lessons: unknown[];
}

interface ModuleNodeStripProps {
	modules: Module[];
	allowedLessonByModule: Record<string, string | null>;
	currentModuleId?: string;
}

export default function ModuleNodeStrip({
	modules,
	allowedLessonByModule,
	currentModuleId,
}: ModuleNodeStripProps) {
	const router = useRouter();

	const handleModuleClick = (module: Module) => {
		const nextLessonId = allowedLessonByModule[module.id];
		if (nextLessonId) {
			router.push(`/module/${module.id}/lesson/${nextLessonId}`);
		}
	};

	return (
		<div className="relative">
			{/* Horizontal scroll container */}
			<div className="overflow-x-auto pb-4 scrollbar-hide">
				<div className="flex items-center gap-4 min-w-max px-2">
					{modules.map((module, index) => {
						const nextLessonId = allowedLessonByModule[module.id];
						const isUnlocked = !!nextLessonId;
						const isCurrent = module.id === currentModuleId;
						const isCompleted = false; // TODO: Calculate from progress

						return (
							<div key={module.id} className="flex items-center gap-4">
								{/* Module node */}
								<motion.button
									initial={{ opacity: 0, scale: 0.8 }}
									animate={{ opacity: 1, scale: 1 }}
									transition={{ delay: index * 0.1 }}
									whileHover={isUnlocked ? { scale: 1.05, y: -4 } : undefined}
									whileTap={isUnlocked ? { scale: 0.95 } : undefined}
									onClick={() => handleModuleClick(module)}
									disabled={!isUnlocked}
									className={`relative flex flex-col items-center justify-center w-24 h-24 rounded-2xl border-2 transition-all ${
										isCurrent
											? 'border-[#00ff9f] bg-[#00ff9f]/10 shadow-lg shadow-[#00ff9f]/30'
											: isUnlocked
											? 'border-gray-700 bg-gray-900 hover:border-[#39e6ff] hover:bg-[#39e6ff]/10'
											: 'border-gray-800 bg-gray-950/50 opacity-50 cursor-not-allowed'
									}`}
								>
									{/* Status icon */}
									<div className="mb-2">
										{isCompleted ? (
											<CheckCircle2 className="w-8 h-8 text-[#00ff9f]" />
										) : isUnlocked ? (
											<Circle className="w-8 h-8 text-[#39e6ff]" />
										) : (
											<Lock className="w-6 h-6 text-gray-600" />
										)}
									</div>

									{/* Module number */}
									<span className="text-xs font-semibold text-gray-400">
										Module {module.order_index + 1}
									</span>

									{/* Pulse effect for current */}
									{isCurrent && (
										<motion.div
											className="absolute inset-0 rounded-2xl border-2 border-[#00ff9f]"
											animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0, 0.5] }}
											transition={{ duration: 2, repeat: Infinity }}
										/>
									)}
								</motion.button>

								{/* Connecting line */}
								{index < modules.length - 1 && (
									<div
										className={`w-8 h-0.5 ${
											isUnlocked ? 'bg-[#00ff9f]/30' : 'bg-gray-800'
										}`}
									/>
								)}
							</div>
						);
					})}
				</div>
			</div>

			{/* Module name tooltip */}
			<div className="mt-4 text-center">
				<p className="text-sm text-gray-400">
					{modules.find((m) => m.id === currentModuleId)?.name || 'Select a module to begin'}
				</p>
			</div>
		</div>
	);
}