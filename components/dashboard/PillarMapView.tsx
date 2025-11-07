/**
 * --- filename: components/dashboard/PillarMapView.tsx ---
 * Phase: 5
 * Status: New
 * Purpose: Geographic pin layout for pillars (map-like visualization)
 */

'use client';

import { motion } from 'framer-motion';
import { GlowCard } from '@/components/ui/GlowCard';
import { MapPin, ChevronRight } from 'lucide-react';
import type { PathWithHierarchy } from '@/types/supabase';

interface PillarMapViewProps {
	pillars: PathWithHierarchy['pillars'];
	onPillarClick: (pillarId: string) => void;
	selectedPillarId?: string;
}

export default function PillarMapView({
	pillars,
	onPillarClick,
	selectedPillarId,
}: PillarMapViewProps) {
	return (
		<div className="relative min-h-[400px] bg-gray-950/50 rounded-2xl border border-gray-800/50 p-8 overflow-hidden">
			{/* Grid background */}
			<div
				className="absolute inset-0 opacity-10"
				style={{
					backgroundImage:
						'linear-gradient(rgba(0,255,159,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,159,0.1) 1px, transparent 1px)',
					backgroundSize: '50px 50px',
				}}
			/>

			{/* Pillars as geographic pins */}
			<div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{pillars.map((pillar, index) => {
					const isSelected = selectedPillarId === pillar.id;
					const positions = [
						{ top: '10%', left: '20%' },
						{ top: '30%', left: '60%' },
						{ top: '50%', left: '30%' },
						{ top: '70%', left: '70%' },
					];
					const position = positions[index % positions.length];

					return (
						<motion.div
							key={pillar.id}
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: index * 0.15 }}
						>
							<GlowCard
								glowColor="green"
								onClick={() => onPillarClick(pillar.id)}
								className={`p-6 cursor-pointer ${
									isSelected ? 'ring-2 ring-[#00ff9f]' : ''
								}`}
							>
								<div className="flex items-start gap-4">
									{/* Pin icon */}
									<motion.div
										animate={isSelected ? { y: [0, -5, 0] } : {}}
										transition={{ duration: 1, repeat: Infinity }}
										className="flex-shrink-0"
									>
										<MapPin
											className={`w-8 h-8 ${
												isSelected ? 'text-[#00ff9f]' : 'text-[#39e6ff]'
											}`}
										/>
									</motion.div>

									{/* Pillar info */}
									<div className="flex-1">
										<div className="flex items-center justify-between mb-2">
											<h3 className="text-lg font-bold text-white">{pillar.name}</h3>
											<span className="text-xs text-gray-500">
												#{pillar.order_index + 1}
											</span>
										</div>
										<p className="text-sm text-gray-400 mb-3 line-clamp-2">
											{pillar.description || 'Explore this learning pillar'}
										</p>
										<div className="flex items-center justify-between">
											<span className="text-xs text-gray-500">
												{pillar.realms.length} realms
											</span>
											<ChevronRight className="w-4 h-4 text-gray-500" />
										</div>
									</div>
								</div>
							</GlowCard>
						</motion.div>
					);
				})}
			</div>
		</div>
	);
}