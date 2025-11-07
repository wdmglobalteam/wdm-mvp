/**
 * --- filename: components/admin/ContentTree.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Hierarchical content tree view
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronDown, Eye, EyeOff, Plus } from 'lucide-react';
import type { PathWithHierarchyAdmin } from '@/types/supabase-helpers';

interface ContentTreeProps {
	paths: PathWithHierarchyAdmin[];
}

export default function ContentTree({ paths }: ContentTreeProps) {
	const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set());
	const [expandedPillars, setExpandedPillars] = useState<Set<string>>(new Set());
	const [expandedRealms, setExpandedRealms] = useState<Set<string>>(new Set());
	const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());

	const togglePath = (pathId: string) => {
		setExpandedPaths((prev) => {
			const newSet = new Set(prev);
			if (newSet.has(pathId)) {
				newSet.delete(pathId);
			} else {
				newSet.add(pathId);
			}
			return newSet;
		});
	};

	const togglePillar = (pillarId: string) => {
		setExpandedPillars((prev) => {
			const newSet = new Set(prev);
			if (newSet.has(pillarId)) {
				newSet.delete(pillarId);
			} else {
				newSet.add(pillarId);
			}
			return newSet;
		});
	};

	const toggleRealm = (realmId: string) => {
		setExpandedRealms((prev) => {
			const newSet = new Set(prev);
			if (newSet.has(realmId)) {
				newSet.delete(realmId);
			} else {
				newSet.add(realmId);
			}
			return newSet;
		});
	};

	const toggleModule = (moduleId: string) => {
		setExpandedModules((prev) => {
			const newSet = new Set(prev);
			if (newSet.has(moduleId)) {
				newSet.delete(moduleId);
			} else {
				newSet.add(moduleId);
			}
			return newSet;
		});
	};

	return (
		<div className="space-y-3">
			{paths.map((path) => {
				const isPathExpanded = expandedPaths.has(path.id);

				return (
					<div key={path.id} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
						{/* Path header */}
						<button
							onClick={() => togglePath(path.id)}
							className="w-full px-6 py-4 flex items-center gap-3 hover:bg-gray-800/50 transition-colors"
						>
							<motion.div
								animate={{ rotate: isPathExpanded ? 90 : 0 }}
								transition={{ duration: 0.2 }}
							>
								<ChevronRight className="w-5 h-5 text-gray-400" />
							</motion.div>
							<div className="flex-1 text-left">
								<div className="flex items-center gap-3">
									<span
										className={`w-2 h-2 rounded-full ${path.published ? 'bg-green-500' : 'bg-gray-600'}`}
									/>
									<span className="font-semibold text-white">{path.name}</span>
									<span className="text-xs text-gray-500">({path.pillars.length} pillars)</span>
								</div>
							</div>
						</button>

						{/* Pillars */}
						<AnimatePresence>
							{isPathExpanded && (
								<motion.div
									initial={{ height: 0, opacity: 0 }}
									animate={{ height: 'auto', opacity: 1 }}
									exit={{ height: 0, opacity: 0 }}
									transition={{ duration: 0.2 }}
									className="border-t border-gray-800"
								>
									{path.pillars.map((pillar) => {
										const isPillarExpanded = expandedPillars.has(pillar.id);

										return (
											<div key={pillar.id} className="border-b border-gray-800 last:border-b-0">
												{/* Pillar header */}
												<button
													onClick={() => togglePillar(pillar.id)}
													className="w-full px-6 py-3 pl-12 flex items-center gap-3 hover:bg-gray-800/50 transition-colors"
												>
													<motion.div
														animate={{ rotate: isPillarExpanded ? 90 : 0 }}
														transition={{ duration: 0.2 }}
													>
														<ChevronRight className="w-4 h-4 text-gray-500" />
													</motion.div>
													<div className="flex-1 text-left">
														<div className="flex items-center gap-3">
															<span
																className={`w-2 h-2 rounded-full ${pillar.published ? 'bg-green-500' : 'bg-gray-600'}`}
															/>
															<span className="text-sm font-medium text-gray-300">{pillar.name}</span>
															<span className="text-xs text-gray-500">({pillar.realms.length} realms)</span>
														</div>
													</div>
												</button>

												{/* Realms */}
												<AnimatePresence>
													{isPillarExpanded && (
														<motion.div
															initial={{ height: 0, opacity: 0 }}
															animate={{ height: 'auto', opacity: 1 }}
															exit={{ height: 0, opacity: 0 }}
															transition={{ duration: 0.2 }}
														>
															{pillar.realms.map((realm) => {
																const isRealmExpanded = expandedRealms.has(realm.id);

																return (
																	<div key={realm.id} className="bg-gray-950/30">
																		{/* Realm header */}
																		<button
																			onClick={() => toggleRealm(realm.id)}
																			className="w-full px-6 py-3 pl-20 flex items-center gap-3 hover:bg-gray-800/50 transition-colors"
																		>
																			<motion.div
																				animate={{ rotate: isRealmExpanded ? 90 : 0 }}
																				transition={{ duration: 0.2 }}
																			>
																				<ChevronRight className="w-4 h-4 text-gray-500" />
																			</motion.div>
																			<div className="flex-1 text-left">
																				<div className="flex items-center gap-3">
																					<span
																						className={`w-2 h-2 rounded-full ${realm.published ? 'bg-green-500' : 'bg-gray-600'}`}
																					/>
																					<span className="text-sm text-gray-400">{realm.name}</span>
																					<span className="text-xs text-gray-500">
																						({realm.modules.length} modules)
																					</span>
																				</div>
																			</div>
																		</button>

																		{/* Modules */}
																		<AnimatePresence>
																			{isRealmExpanded && (
																				<motion.div
																					initial={{ height: 0, opacity: 0 }}
																					animate={{ height: 'auto', opacity: 1 }}
																					exit={{ height: 0, opacity: 0 }}
																					transition={{ duration: 0.2 }}
																				>
																					{realm.modules.map((module) => {
																						const isModuleExpanded = expandedModules.has(module.id);

																						return (
																							<div key={module.id} className="bg-gray-950/50">
																								{/* Module header */}
																								<button
																									onClick={() => toggleModule(module.id)}
																									className="w-full px-6 py-3 pl-28 flex items-center gap-3 hover:bg-gray-800/50 transition-colors"
																								>
																									<motion.div
																										animate={{ rotate: isModuleExpanded ? 90 : 0 }}
																										transition={{ duration: 0.2 }}
																									>
																										<ChevronRight className="w-4 h-4 text-gray-500" />
																									</motion.div>
																									<div className="flex-1 text-left">
																										<div className="flex items-center gap-3">
																											<span
																												className={`w-2 h-2 rounded-full ${module.published ? 'bg-green-500' : 'bg-gray-600'}`}
																											/>
																											<span className="text-sm text-gray-500">{module.name}</span>
																											<span className="text-xs text-gray-600">
																												({module.lessons.length} lessons)
																											</span>
																										</div>
																									</div>
																									<Link
																										href={`/admin/lesson/new?moduleId=${module.id}`}
																										onClick={(e) => e.stopPropagation()}
																										className="text-xs text-green-400 hover:text-green-300 flex items-center gap-1"
																									>
																										<Plus className="w-3 h-3" />
																										Add
																									</Link>
																								</button>

																								{/* Lessons */}
																								<AnimatePresence>
																									{isModuleExpanded && (
																										<motion.div
																											initial={{ height: 0, opacity: 0 }}
																											animate={{ height: 'auto', opacity: 1 }}
																											exit={{ height: 0, opacity: 0 }}
																											transition={{ duration: 0.2 }}
																											className="bg-gray-950/70"
																										>
																											{module.lessons.length === 0 ? (
																												<div className="px-6 py-3 pl-36 text-xs text-gray-600 italic">
																													No lessons yet
																												</div>
																											) : (
																												module.lessons.map((lesson) => (
																													<Link
																														key={lesson.id}
																														href={`/admin/lesson/${lesson.id}/edit`}
																														className="block px-6 py-2 pl-36 hover:bg-gray-800/50 transition-colors group"
																													>
																														<div className="flex items-center gap-3">
																															{lesson.published ? (
																																<Eye className="w-3 h-3 text-green-500" />
																															) : (
																																<EyeOff className="w-3 h-3 text-gray-600" />
																															)}
																															<span className="text-xs text-gray-500 group-hover:text-gray-300">
																																{lesson.title}
																															</span>
																															<span className="text-xs text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">
																																Edit →
																															</span>
																														</div>
																													</Link>
																												))
																											)}
																										</motion.div>
																									)}
																								</AnimatePresence>
																							</div>
																						);
																					})}
																				</motion.div>
																			)}
																		</AnimatePresence>
																	</div>
																);
															})}
														</motion.div>
													)}
												</AnimatePresence>
											</div>
										);
									})}
								</motion.div>
							)}
						</AnimatePresence>
					</div>
				);
			})}
		</div>
	);
}