/**
 * --- filename: components/explore/PathPreviewCard.tsx ---
 * Phase: 7
 * Status: Upgraded - Sophisticated card design with constellation effects
 * Purpose: Individual path card with neon accents and particle animations
 */

'use client';

import { motion } from 'framer-motion';
import { useAuth } from '@/lib/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { BookOpen, Clock, ArrowRight, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface Path {
	id: string;
	name: string;
	slug: string;
	description: string | null;
	lessonCount: number;
}

interface PathPreviewCardProps {
	path: Path;
	index: number;
}

export default function PathPreviewCard({ path, index }: PathPreviewCardProps) {
	const { user } = useAuth();
	const router = useRouter();
	const [isHovered, setIsHovered] = useState(false);

	const estimatedHours = Math.ceil(path.lessonCount * 0.5);
	const accentColor = index % 2 === 0 ? '#00ff9f' : '#39e6ff';

	const handleClick = () => {
		if (user) {
			router.push('/dashboard');
		} else {
			router.push('/auth');
		}
	};

	return (
		<motion.div
			initial={{ opacity: 0, y: 30 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true }}
			transition={{ duration: 0.6, delay: index * 0.1 }}
			whileHover={{ y: -12 }}
			onHoverStart={() => setIsHovered(true)}
			onHoverEnd={() => setIsHovered(false)}
			className="group relative h-full"
		>
			{/* Outer glow effect */}
			<motion.div
				className="absolute -inset-2 rounded-2xl opacity-0 blur-xl"
				animate={{
					opacity: isHovered ? 0.4 : 0,
				}}
				style={{ background: accentColor }}
			/>

			{/* Card container */}
			<div 
				className="relative h-full rounded-2xl p-[1px] overflow-hidden"
				style={{
					background: isHovered 
						? `linear-gradient(135deg, ${accentColor}40, transparent)` 
						: 'rgba(255,255,255,0.1)',
				}}
			>
				{/* Inner card */}
				<div 
					className="relative h-full rounded-2xl p-6 md:p-8 overflow-hidden backdrop-blur-sm"
					style={{ backgroundColor: '#0d1f4a' }}
				>
					{/* Animated constellation nodes */}
					<div className="absolute inset-0 pointer-events-none overflow-hidden">
						{Array.from({ length: 8 }).map((_, i) => (
							<motion.div
								key={i}
								className="absolute rounded-full"
								style={{
									width: 3,
									height: 3,
									left: `${(i * 23 + 10) % 90}%`,
									top: `${(i * 37 + 15) % 80}%`,
									background: accentColor,
									boxShadow: `0 0 8px ${accentColor}`,
								}}
								animate={{
									opacity: [0.2, 0.6, 0.2],
									scale: [1, 1.5, 1],
								}}
								transition={{
									duration: 3,
									repeat: Infinity,
									delay: i * 0.3,
								}}
							/>
						))}
					</div>

					{/* Gradient sweep on hover */}
					<motion.div
						className="absolute inset-0"
						initial={{ x: '-100%' }}
						animate={{ x: isHovered ? '200%' : '-100%' }}
						transition={{ duration: 1.5 }}
						style={{
							background: `linear-gradient(90deg, transparent, ${accentColor}20, transparent)`,
						}}
					/>

					{/* Content */}
					<div className="relative z-10">
						{/* Icon */}
						<motion.div
							className="w-14 h-14 rounded-xl flex items-center justify-center mb-4 relative"
							style={{
								backgroundColor: `${accentColor}20`,
								border: `1px solid ${accentColor}40`,
							}}
							whileHover={{ scale: 1.1, rotate: 5 }}
							transition={{ type: 'spring', stiffness: 300 }}
						>
							<motion.div
								className="absolute inset-0 rounded-xl opacity-0"
								animate={{ opacity: isHovered ? 0.3 : 0 }}
								style={{ background: accentColor, filter: 'blur(12px)' }}
							/>
							<span className="text-2xl relative z-10">
								{path.slug === 'frontend-development' ? '🎨' : '💻'}
							</span>
						</motion.div>

						{/* Title */}
						<h3 
							className="text-xl md:text-2xl mb-3 transition-colors duration-300"
							style={{ color: isHovered ? accentColor : 'white' }}
						>
							{path.name}
						</h3>

						{/* Description */}
						<p className="text-gray-400 text-sm md:text-base mb-6 line-clamp-3 leading-relaxed">
							{path.description ?? 'Comprehensive learning path for mastering modern web development.'}
						</p>

						{/* Stats */}
						<div className="flex items-center gap-4 mb-6 text-sm text-gray-400">
							<motion.div 
								className="flex items-center gap-1.5"
								whileHover={{ scale: 1.05 }}
							>
								<BookOpen className="w-4 h-4" style={{ color: accentColor }} />
								<span>{path.lessonCount} lessons</span>
							</motion.div>
							<motion.div 
								className="flex items-center gap-1.5"
								whileHover={{ scale: 1.05 }}
							>
								<Clock className="w-4 h-4" style={{ color: accentColor }} />
								<span>~{estimatedHours}hrs</span>
							</motion.div>
						</div>

						{/* CTA Button */}
						<motion.button
							onClick={handleClick}
							className="w-full py-3 rounded-lg transition-all flex items-center justify-center gap-2 group/btn relative overflow-hidden"
							style={{
								backgroundColor: `${accentColor}20`,
								border: `1px solid ${accentColor}40`,
								color: accentColor,
							}}
							whileHover={{ 
								backgroundColor: accentColor,
								color: '#0a1738',
								boxShadow: `0 0 20px ${accentColor}60`,
							}}
							whileTap={{ scale: 0.95 }}
						>
							<motion.div
								className="absolute inset-0"
								animate={{
									background: isHovered 
										? `linear-gradient(90deg, transparent, ${accentColor}40, transparent)`
										: 'transparent',
									x: isHovered ? ['0%', '200%'] : '0%',
								}}
								transition={{ duration: 1.5, repeat: isHovered ? Infinity : 0 }}
							/>
							<span className="relative z-10 flex items-center gap-2">
								{user ? 'Continue Learning' : 'Start Learning'}
								<motion.span
									animate={{ x: isHovered ? [0, 4, 0] : 0 }}
									transition={{ duration: 1, repeat: isHovered ? Infinity : 0 }}
								>
									<ArrowRight className="w-4 h-4" />
								</motion.span>
							</span>
						</motion.button>
					</div>

					{/* Corner sparkle */}
					<motion.div
						className="absolute top-4 right-4"
						animate={{
							opacity: isHovered ? [0, 1, 0] : 0,
							scale: isHovered ? [0, 1.2, 0] : 0,
							rotate: [0, 180],
						}}
						transition={{ duration: 1.5 }}
					>
						<Sparkles className="w-5 h-5" style={{ color: accentColor }} />
					</motion.div>

					{/* Decorative gradient blob */}
					<motion.div 
						className="absolute -bottom-10 -right-10 w-40 h-40 rounded-full blur-3xl"
						style={{ background: `${accentColor}15` }}
						animate={{
							scale: isHovered ? 1.5 : 1,
							opacity: isHovered ? 0.3 : 0.15,
						}}
					/>
				</div>
			</div>
		</motion.div>
	);
}
