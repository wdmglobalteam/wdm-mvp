/**
 * --- filename: components/dashboard/JourneyMap.tsx ---
 * Phase: 6
 * Status: Modified
 * Changes: Mobile-optimized cards, better touch targets, responsive grid
 */

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PillarMapView from './PillarMapView';
import ModuleNodeStrip from './ModuleNodeStrip';
import { GlowCard } from '@/components/ui/GlowCard';
import { ChevronLeft, Layers } from 'lucide-react';
import type { PathWithHierarchy } from '@/types/supabase';

interface JourneyMapProps {
	hierarchy: PathWithHierarchy;
	allowedLessonByModule: Record<string, string | null>;
}

export default function JourneyMap({ hierarchy, allowedLessonByModule }: JourneyMapProps) {
	const [selectedPillarId, setSelectedPillarId] = useState<string | undefined>(undefined);
    const [selectedRealmId, setSelectedRealmId] = useState<string | undefined>(undefined);

	const selectedPillar = hierarchy.pillars.find((p) => p.id === selectedPillarId);
	const selectedRealm = selectedPillar?.realms.find((r) => r.id === selectedRealmId);

	return (
		<div className="space-y-4 md:space-y-6">
			<AnimatePresence mode="wait">
				{/* Level 1: Pillars */}
				{!selectedPillarId && (
					<motion.div
						key="pillars"
						initial={{ opacity: 0, x: -20 }}
						animate={{ opacity: 1, x: 0 }}
						exit={{ opacity: 0, x: 20 }}
					>
						<h2 className="text-xl md:text-2xl font-bold mb-4 flex items-center gap-2 md:gap-3">
							<Layers className="w-5 h-5 md:w-6 md:h-6 text-[#00ff9f]" />
							Choose Your Learning Pillar
						</h2>
						<PillarMapView
							pillars={hierarchy.pillars}
							onPillarClick={setSelectedPillarId}
							selectedPillarId={selectedPillarId}
						/>
					</motion.div>
				)}

				{/* Level 2: Realms */}
				{selectedPillarId && !selectedRealmId && (
					<motion.div
						key="realms"
						initial={{ opacity: 0, x: -20 }}
						animate={{ opacity: 1, x: 0 }}
						exit={{ opacity: 0, x: 20 }}
					>
						<button
							onClick={() => setSelectedPillarId(undefined)}
							className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4 min-h-[44px] px-3 -mx-3 rounded-lg hover:bg-gray-800"
						>
							<ChevronLeft className="w-5 h-5" />
							<span className="text-sm md:text-base">Back to Pillars</span>
						</button>

						<h2 className="text-lg md:text-2xl font-bold mb-4 flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
							<span className="text-[#00ff9f]">{selectedPillar?.name}</span>
							<span className="text-gray-600 hidden md:inline">→</span>
							<span className="text-gray-400 text-base md:text-2xl">Select Realm</span>
						</h2>

						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
							{selectedPillar?.realms.map((realm, index) => {
								const moduleCount = realm.modules.length;
								const totalLessons = realm.modules.reduce(
									(sum, m) => sum + m.lessons.length,
									0
								);

								return (
									<motion.div
										key={realm.id}
										initial={{ opacity: 0, y: 20 }}
										animate={{ opacity: 1, y: 0 }}
										transition={{ delay: index * 0.1 }}
									>
										<GlowCard
											glowColor="cyan"
											onClick={() => setSelectedRealmId(realm.id)}
											className="p-4 md:p-6 cursor-pointer min-h-[120px] active:scale-95 transition-transform"
										>
											<div className="space-y-2 md:space-y-3">
												<div className="flex items-center justify-between">
													<h3 className="text-lg md:text-xl font-bold text-white">{realm.name}</h3>
													<span className="text-xs text-gray-500">#{realm.order_index + 1}</span>
												</div>
												{realm.description && (
													<p className="text-sm text-gray-400 line-clamp-2">
														{realm.description}
													</p>
												)}
												<div className="flex items-center gap-3 md:gap-4 text-xs text-gray-500">
													<span>{moduleCount} modules</span>
													<span>•</span>
													<span>{totalLessons} lessons</span>
												</div>
											</div>
										</GlowCard>
									</motion.div>
								);
							})}
						</div>
					</motion.div>
				)}

				{/* Level 3: Modules (with node strip) */}
				{selectedRealmId && selectedRealm && (
					<motion.div
						key="modules"
						initial={{ opacity: 0, x: -20 }}
						animate={{ opacity: 1, x: 0 }}
						exit={{ opacity: 0, x: 20 }}
					>
						<button
							onClick={() => setSelectedRealmId(undefined)}
							className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4 min-h-[44px] px-3 -mx-3 rounded-lg hover:bg-gray-800"
						>
							<ChevronLeft className="w-5 h-5" />
							<span className="text-sm md:text-base">Back to Realms</span>
						</button>

						<h2 className="text-lg md:text-2xl font-bold mb-4 md:mb-6 flex flex-col md:flex-row md:items-center gap-2 md:gap-3">
							<span className="text-gray-400 text-base md:text-2xl">{selectedPillar?.name}</span>
							<span className="text-gray-600 hidden md:inline">→</span>
							<span className="text-[#39e6ff]">{selectedRealm.name}</span>
						</h2>

						<GlowCard glowColor="blue" className="p-4 md:p-8">
							<ModuleNodeStrip
								modules={selectedRealm.modules}
								allowedLessonByModule={allowedLessonByModule}
							/>

							{/* Module details */}
							<div className="mt-6 md:mt-8 space-y-3 md:space-y-4">
								<h3 className="text-base md:text-lg font-semibold text-gray-300">Available Modules</h3>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
									{selectedRealm.modules.map((module) => {
										const nextLessonId = allowedLessonByModule[module.id];
										const isUnlocked = !!nextLessonId;

										return (
											<div
												key={module.id}
												className={`p-4 rounded-xl border min-h-[100px] ${
													isUnlocked
														? 'border-gray-700 bg-gray-900/50'
														: 'border-gray-800 bg-gray-950/50 opacity-50'
												}`}
											>
												<div className="flex items-start justify-between mb-2">
													<h4 className="font-semibold text-white text-sm md:text-base">{module.name}</h4>
													{!isUnlocked && (
														<span className="text-xs px-2 py-1 bg-gray-800 rounded text-gray-500">
															Locked
														</span>
													)}
												</div>
												{module.description && (
													<p className="text-xs md:text-sm text-gray-400 mb-2 md:mb-3 line-clamp-2">{module.description}</p>
												)}
												<p className="text-xs text-gray-500">{module.lessons.length} lessons</p>
											</div>
										);
									})}
								</div>
							</div>
						</GlowCard>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}