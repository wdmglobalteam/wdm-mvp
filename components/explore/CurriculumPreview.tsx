/**
 * --- filename: components/explore/CurriculumPreview.tsx ---
 * Phase: 7
 * Status: Upgraded - Sophisticated expandable curriculum with neon aesthetics
 * Purpose: Expandable curriculum tree with constellation-style design
 */

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Lock, BookOpen, Target, Map } from 'lucide-react';

// Sample curriculum data
const curriculumData = {
	path: 'Frontend Development',
	pillars: [
		{
			id: '1',
			name: 'Wisdom (Fundamentals)',
			icon: '📚',
			color: '#00ff9f',
			realms: [
				{
					id: 'r1',
					name: 'HTML Mastery',
					modules: [
						{ id: 'm1', name: 'HTML Basics', lessonCount: 5, locked: false },
						{ id: 'm2', name: 'Semantic HTML', lessonCount: 4, locked: false },
					],
				},
				{
					id: 'r2',
					name: 'CSS Foundations',
					modules: [
						{ id: 'm3', name: 'CSS Basics', lessonCount: 6, locked: false },
						{ id: 'm4', name: 'Flexbox & Grid', lessonCount: 5, locked: true },
					],
				},
			],
		},
		{
			id: '2',
			name: 'Design (Styling & UX)',
			icon: '🎨',
			color: '#39e6ff',
			realms: [
				{
					id: 'r3',
					name: 'Modern CSS',
					modules: [
						{ id: 'm5', name: 'Animations', lessonCount: 4, locked: true },
						{ id: 'm6', name: 'Responsive Design', lessonCount: 6, locked: true },
					],
				},
			],
		},
		{
			id: '3',
			name: 'Mastery (JavaScript & Frameworks)',
			icon: '⚡',
			color: '#00ff9f',
			realms: [
				{
					id: 'r4',
					name: 'JavaScript Fundamentals',
					modules: [
						{ id: 'm7', name: 'Variables & Functions', lessonCount: 7, locked: true },
						{ id: 'm8', name: 'DOM Manipulation', lessonCount: 5, locked: true },
					],
				},
			],
		},
	],
};

export default function CurriculumPreview() {
	const [expandedPillar, setExpandedPillar] = useState<string | null>('1');
	const [expandedRealm, setExpandedRealm] = useState<string | null>('r1');
	const [hoveredPillar, setHoveredPillar] = useState<string | null>(null);

	return (
		<motion.div
			initial={{ opacity: 0, y: 30 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true }}
			transition={{ duration: 0.8 }}
			className="max-w-5xl mx-auto relative"
		>
			{/* Floating particles */}
			<div className="absolute inset-0 pointer-events-none overflow-hidden">
				{Array.from({ length: 8 }).map((_, i) => (
					<motion.div
						key={i}
						className="absolute w-1 h-1 rounded-full"
						style={{
							left: `${(i * 15 + 5) % 100}%`,
							top: `${(i * 25 + 10) % 100}%`,
							background: i % 2 === 0 ? '#00ff9f' : '#39e6ff',
							boxShadow: `0 0 8px ${i % 2 === 0 ? '#00ff9f' : '#39e6ff'}`,
						}}
						animate={{
							y: [0, -30, 0],
							opacity: [0.2, 0.6, 0.2],
						}}
						transition={{
							duration: 4,
							repeat: Infinity,
							delay: i * 0.5,
						}}
					/>
				))}
			</div>

			<div className="text-center mb-12 relative z-10">
				<motion.h2 
					className="text-3xl md:text-4xl mb-4"
					animate={{
						textShadow: [
							'0 0 20px rgba(0,255,159,0.3)',
							'0 0 30px rgba(57,230,255,0.3)',
							'0 0 20px rgba(0,255,159,0.3)',
						],
					}}
					transition={{ duration: 4, repeat: Infinity }}
				>
					Full Curriculum Preview
				</motion.h2>
				<p className="text-xl text-gray-400">
					Explore our structured learning path from fundamentals to mastery
				</p>
			</div>

			<motion.div 
				className="border rounded-2xl p-6 md:p-8 relative overflow-hidden backdrop-blur-sm"
				style={{
					backgroundColor: '#0d1f4a',
					borderColor: '#00ff9f40',
				}}
				whileHover={{ boxShadow: '0 0 40px rgba(0,255,159,0.2)' }}
			>
				{/* Ambient glow effect */}
				<motion.div
					className="absolute inset-0 opacity-20"
					animate={{
						background: [
							'radial-gradient(circle at 20% 30%, rgba(0,255,159,0.15) 0%, transparent 50%)',
							'radial-gradient(circle at 80% 70%, rgba(57,230,255,0.15) 0%, transparent 50%)',
							'radial-gradient(circle at 20% 30%, rgba(0,255,159,0.15) 0%, transparent 50%)',
						],
					}}
					transition={{ duration: 10, repeat: Infinity }}
				/>

				{/* Path header */}
				<div className="flex items-center gap-3 mb-6 pb-6 border-b relative z-10" style={{ borderColor: '#00ff9f20' }}>
					<motion.div 
						className="w-12 h-12 rounded-lg border flex items-center justify-center relative"
						style={{
							backgroundColor: '#00ff9f20',
							borderColor: '#00ff9f',
						}}
						whileHover={{ scale: 1.1, rotate: 5 }}
					>
						<motion.div
							className="absolute inset-0 rounded-lg opacity-0"
							whileHover={{ opacity: 0.3 }}
							style={{ background: '#00ff9f', filter: 'blur(10px)' }}
						/>
						<Map className="w-6 h-6" style={{ color: '#00ff9f' }} />
					</motion.div>
					<div>
						<h3 className="text-xl">{curriculumData.path}</h3>
						<p className="text-sm text-gray-400">Complete Learning Journey</p>
					</div>
				</div>

				{/* Pillars */}
				<div className="space-y-4 relative z-10">
					{curriculumData.pillars.map((pillar, pillarIndex) => (
						<motion.div 
							key={pillar.id} 
							className="border rounded-lg overflow-hidden"
							style={{
								borderColor: expandedPillar === pillar.id ? `${pillar.color}60` : '#ffffff20',
								backgroundColor: '#0a1738',
							}}
							onHoverStart={() => setHoveredPillar(pillar.id)}
							onHoverEnd={() => setHoveredPillar(null)}
							whileHover={{ boxShadow: `0 0 20px ${pillar.color}40` }}
						>
							{/* Pillar header */}
							<motion.button
								onClick={() => setExpandedPillar(expandedPillar === pillar.id ? null : pillar.id)}
								className="w-full flex items-center justify-between p-4 transition-all relative overflow-hidden"
								style={{
									backgroundColor: expandedPillar === pillar.id ? `${pillar.color}10` : 'transparent',
								}}
								whileHover={{ backgroundColor: `${pillar.color}15` }}
							>
								{/* Sweep effect on hover */}
								{hoveredPillar === pillar.id && (
									<motion.div
										className="absolute inset-0"
										initial={{ x: '-100%' }}
										animate={{ x: '200%' }}
										transition={{ duration: 1.5, repeat: Infinity }}
										style={{
											background: `linear-gradient(90deg, transparent, ${pillar.color}20, transparent)`,
										}}
									/>
								)}

								<div className="flex items-center gap-3 relative z-10">
									<motion.span 
										className="text-2xl"
										animate={{
											scale: hoveredPillar === pillar.id ? [1, 1.2, 1] : 1,
										}}
										transition={{ duration: 0.5 }}
									>
										{pillar.icon}
									</motion.span>
									<div className="text-left">
										<h4 className="font-semibold" style={{ color: pillar.color }}>
											{pillar.name}
										</h4>
										<p className="text-xs text-gray-500">{pillar.realms.length} realms</p>
									</div>
								</div>
								<motion.div
									animate={{ rotate: expandedPillar === pillar.id ? 90 : 0 }}
									transition={{ duration: 0.3, type: 'spring' }}
								>
									<ChevronRight className="w-5 h-5" style={{ color: pillar.color }} />
								</motion.div>
							</motion.button>

							{/* Realms */}
							<AnimatePresence>
								{expandedPillar === pillar.id && (
									<motion.div
										initial={{ height: 0, opacity: 0 }}
										animate={{ height: 'auto', opacity: 1 }}
										exit={{ height: 0, opacity: 0 }}
										transition={{ duration: 0.3 }}
										className="overflow-hidden"
									>
										<div className="p-4 space-y-3" style={{ backgroundColor: '#0a173880' }}>
											{pillar.realms.map((realm) => (
												<motion.div 
													key={realm.id} 
													className="border rounded-lg overflow-hidden"
													style={{ borderColor: '#ffffff15' }}
													whileHover={{ borderColor: `${pillar.color}40` }}
												>
													{/* Realm header */}
													<motion.button
														onClick={() =>
															setExpandedRealm(expandedRealm === realm.id ? null : realm.id)
														}
														className="w-full flex items-center justify-between p-3 transition-all"
														style={{
															backgroundColor: expandedRealm === realm.id ? `${pillar.color}08` : 'transparent',
														}}
														whileHover={{ backgroundColor: `${pillar.color}12` }}
													>
														<div className="flex items-center gap-2">
															<Target className="w-4 h-4" style={{ color: pillar.color }} />
															<span className="text-sm">{realm.name}</span>
														</div>
														<motion.div
															animate={{ rotate: expandedRealm === realm.id ? 90 : 0 }}
															transition={{ duration: 0.2 }}
														>
															<ChevronRight className="w-4 h-4 text-gray-500" />
														</motion.div>
													</motion.button>

													{/* Modules */}
													<AnimatePresence>
														{expandedRealm === realm.id && (
															<motion.div
																initial={{ height: 0, opacity: 0 }}
																animate={{ height: 'auto', opacity: 1 }}
																exit={{ height: 0, opacity: 0 }}
																transition={{ duration: 0.2 }}
																className="overflow-hidden"
															>
																<div className="p-3 space-y-2" style={{ backgroundColor: '#0a1738' }}>
																	{realm.modules.map((module, moduleIndex) => (
																		<motion.div
																			key={module.id}
																			className="flex items-center justify-between p-2 rounded transition-all"
																			style={{
																				backgroundColor: module.locked ? '#0d1f4a40' : '#0d1f4a',
																				opacity: module.locked ? 0.6 : 1,
																			}}
																			initial={{ opacity: 0, x: -20 }}
																			animate={{ opacity: module.locked ? 0.6 : 1, x: 0 }}
																			transition={{ delay: moduleIndex * 0.05 }}
																			whileHover={{ 
																				x: module.locked ? 0 : 4,
																				backgroundColor: module.locked ? '#0d1f4a40' : '#0d1f4a',
																			}}
																		>
																			<div className="flex items-center gap-2">
																				<BookOpen className="w-3.5 h-3.5 text-gray-500" />
																				<span className="text-sm">{module.name}</span>
																			</div>
																			<div className="flex items-center gap-2">
																				<span className="text-xs text-gray-500">
																					{module.lessonCount} lessons
																				</span>
																				{module.locked && (
																					<motion.div
																						animate={{ scale: [1, 1.1, 1] }}
																						transition={{ duration: 2, repeat: Infinity }}
																					>
																						<Lock className="w-3 h-3 text-gray-600" />
																					</motion.div>
																				)}
																			</div>
																		</motion.div>
																	))}
																</div>
															</motion.div>
														)}
													</AnimatePresence>
												</motion.div>
											))}
										</div>
									</motion.div>
								)}
							</AnimatePresence>
						</motion.div>
					))}
				</div>

				{/* Footer note */}
				<motion.div 
					className="mt-6 p-4 border rounded-lg relative overflow-hidden backdrop-blur-sm"
					style={{
						backgroundColor: '#39e6ff10',
						borderColor: '#39e6ff40',
					}}
					whileHover={{ borderColor: '#39e6ff', boxShadow: '0 0 20px rgba(57,230,255,0.2)' }}
				>
					<motion.div
						className="absolute inset-0"
						animate={{
							background: [
								'linear-gradient(90deg, transparent, rgba(57,230,255,0.1), transparent)',
								'linear-gradient(90deg, transparent, rgba(57,230,255,0.1), transparent)',
							],
							x: ['-100%', '200%'],
						}}
						transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
					/>
					<p className="text-sm text-gray-300 relative z-10 flex items-center gap-2">
						<Lock className="w-4 h-4" style={{ color: '#39e6ff' }} />
						Locked modules unlock as you complete prerequisites. Sequential learning ensures mastery.
					</p>
				</motion.div>
			</motion.div>
		</motion.div>
	);
}
