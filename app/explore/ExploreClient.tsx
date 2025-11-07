/**
 * --- filename: app/explore/ExploreClient.tsx ---
 * Phase: 7
 * Status: Upgraded - Matching HeroSection aesthetic
 * Purpose: Client component for explore page with sophisticated animations
 */

'use client';

import { motion } from 'framer-motion';
import { useAuth } from '@/lib/hooks/useAuth';
import { useRouter } from 'next/navigation';
import PathPreviewCard from '@/components/explore/PathPreviewCard';
import InteractiveDemo from '@/components/explore/InteractiveDemo';
import CurriculumPreview from '@/components/explore/CurriculumPreview';
import TestimonialCarousel from '@/components/explore/TestimonialCarousel';
import { Sparkles, Code2, Trophy, Users, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Path {
	id: string;
	name: string;
	slug: string;
	description: string | null;
	lessonCount: number;
}

interface ExploreClientProps {
	paths: Path[];
}

interface Particle {
	id: number;
	x: number;
	y: number;
	size: number;
	duration: number;
	delay: number;
}

export default function ExploreClient({ paths }: ExploreClientProps) {
	const { user } = useAuth();
	const router = useRouter();
	const [particles, setParticles] = useState<Particle[]>([]);
	const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

	// Generate ambient particles
	useEffect(() => {
		const list: Particle[] = Array.from({ length: 40 }, (_, i) => ({
			id: i,
			x: Math.random() * 100,
			y: Math.random() * 100,
			size: Math.random() * 2 + 0.5,
			duration: 3 + Math.random() * 4,
			delay: Math.random() * 2,
		}));
		setParticles(list);
	}, []);

	const handleMouseMove = (e: React.MouseEvent) => {
		setMousePosition({ x: e.clientX, y: e.clientY });
	};

	const handleStartLearning = () => {
		if (user) {
			router.push('/dashboard');
		} else {
			router.push('/auth');
		}
	};

	return (
		<div className="min-h-screen text-white relative overflow-hidden" style={{ backgroundColor: '#0a1738' }} onMouseMove={handleMouseMove}>
			{/* Ambient Particle Field */}
			<div className="fixed inset-0 pointer-events-none">
				{particles.map((p) => (
					<motion.div
						key={p.id}
						className="absolute rounded-full"
						style={{
							width: p.size * 2,
							height: p.size * 2,
							left: `${p.x}%`,
							top: `${p.y}%`,
							background: p.id % 2 === 0 ? '#00ff9f' : '#39e6ff',
							opacity: 0.2,
							boxShadow: `0 0 ${p.size * 4}px ${p.id % 2 === 0 ? '#00ff9f' : '#39e6ff'}`,
						}}
						animate={{
							y: [0, -30, 0],
							x: [0, Math.sin(p.id) * 20, 0],
							opacity: [0.1, 0.3, 0.1],
							scale: [1, 1.2, 1],
						}}
						transition={{
							duration: p.duration,
							repeat: Infinity,
							delay: p.delay,
							ease: 'easeInOut',
						}}
					/>
				))}
			</div>

			{/* Interactive Cursor Glow */}
			<motion.div
				className="fixed w-96 h-96 pointer-events-none rounded-full"
				style={{
					background: 'radial-gradient(circle, rgba(0,255,159,0.08) 0%, transparent 70%)',
					filter: 'blur(40px)',
					left: mousePosition.x - 192,
					top: mousePosition.y - 192,
				}}
			/>

			{/* Hero Section */}
			<section className="relative py-20 md:py-32 overflow-hidden">
				{/* Animated gradient overlay */}
				<motion.div 
					className="absolute inset-0 opacity-30"
					animate={{
						background: [
							'radial-gradient(circle at 20% 50%, rgba(0,255,159,0.1) 0%, transparent 50%)',
							'radial-gradient(circle at 80% 50%, rgba(57,230,255,0.1) 0%, transparent 50%)',
							'radial-gradient(circle at 20% 50%, rgba(0,255,159,0.1) 0%, transparent 50%)',
						],
					}}
					transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
				/>

				<div className="container mx-auto px-4 relative z-10">
					<motion.div
						initial={{ opacity: 0, y: 30 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.8 }}
						className="text-center max-w-4xl mx-auto"
					>
						<motion.div
							initial={{ scale: 0 }}
							animate={{ scale: 1 }}
							transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
							className="inline-block mb-6"
						>
							<div className="px-6 py-2 bg-[#00ff9f]/10 border border-[#00ff9f]/30 rounded-full text-[#00ff9f] font-semibold text-sm backdrop-blur-sm">
								<Sparkles className="inline w-4 h-4 mr-2" />
								Interactive Learning Platform
							</div>
						</motion.div>

						<motion.h1 
							className="text-4xl md:text-6xl mb-6 relative"
							animate={{
								textShadow: [
									'0 0 20px rgba(0,255,159,0.3)',
									'0 0 30px rgba(57,230,255,0.4)',
									'0 0 20px rgba(0,255,159,0.3)',
								],
							}}
							transition={{ duration: 4, repeat: Infinity }}
						>
							Master Web Development
							<motion.span 
								className="block text-[#00ff9f] mt-2"
								animate={{
									textShadow: [
										'0 0 30px rgba(0,255,159,0.5)',
										'0 0 50px rgba(0,255,159,0.3)',
										'0 0 30px rgba(0,255,159,0.5)',
									],
								}}
								transition={{ duration: 3, repeat: Infinity }}
							>
								One Lesson at a Time
							</motion.span>
						</motion.h1>

						<p className="text-xl text-gray-300 mb-8 leading-relaxed">
							Structured curriculum, hands-on projects, and real-world skills.
							<br className="hidden md:block" />
							Join thousands of students building their future.
						</p>

						<div className="flex flex-col sm:flex-row gap-4 justify-center">
							<motion.button
								whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(0,255,159,0.4)' }}
								whileTap={{ scale: 0.95 }}
								onClick={handleStartLearning}
								className="group px-8 py-4 bg-[#00ff9f] hover:bg-[#00ff9f]/90 text-[#0a1738] rounded-lg font-semibold text-lg transition-all relative overflow-hidden"
							>
								<motion.div
									className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
									animate={{ x: ['-100%', '200%'] }}
									transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
								/>
								<span className="relative z-10 flex items-center justify-center">
									<Zap className="mr-2 h-5 w-5" />
									{user ? 'Go to Dashboard' : 'Start Learning Free'}
								</span>
							</motion.button>

							<motion.button
								whileHover={{ scale: 1.05, borderColor: '#39e6ff' }}
								whileTap={{ scale: 0.95 }}
								onClick={() => {
									document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
								}}
								className="px-8 py-4 bg-transparent border-2 border-[#39e6ff]/50 hover:border-[#39e6ff] hover:bg-[#39e6ff]/10 rounded-lg font-semibold text-lg transition-all backdrop-blur-sm"
							>
								Try Demo Lesson
							</motion.button>
						</div>

						{/* Stats */}
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.5, duration: 0.8 }}
							className="flex flex-wrap justify-center gap-12 mt-16"
						>
							{[
								{ icon: Users, value: '500+', label: 'Active Students', color: '#00ff9f' },
								{ icon: Code2, value: '50+', label: 'Hands-on Projects', color: '#39e6ff' },
								{ icon: Trophy, value: '98%', label: 'Success Rate', color: '#00ff9f' },
							].map((stat, i) => (
								<motion.div
									key={i}
									className="text-center relative"
									whileHover={{ scale: 1.1 }}
									animate={{ y: [0, -8, 0] }}
									transition={{
										y: { duration: 2, repeat: Infinity, delay: i * 0.2 },
										scale: { duration: 0.2 },
									}}
								>
									<motion.div
										className="absolute inset-0 rounded-full blur-xl opacity-0"
										whileHover={{ opacity: 0.3 }}
										style={{ background: stat.color }}
									/>
									<stat.icon 
										className="w-8 h-8 mx-auto mb-2 relative z-10" 
										style={{ color: stat.color }}
									/>
									<div className="text-2xl md:text-3xl text-white relative z-10" style={{ textShadow: `0 0 20px ${stat.color}40` }}>
										{stat.value}
									</div>
									<div className="text-sm text-gray-400">{stat.label}</div>
								</motion.div>
							))}
						</motion.div>
					</motion.div>
				</div>
			</section>

			{/* Learning Paths */}
			<section className="py-20 relative">
				<div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#00ff9f]/5 to-transparent" />
				<div className="container mx-auto px-4 relative z-10">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.8 }}
						className="text-center mb-12"
					>
						<h2 className="text-3xl md:text-4xl mb-4">Choose Your Path</h2>
						<p className="text-xl text-gray-400">
							Structured learning journeys designed for your success
						</p>
					</motion.div>

					<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
						{paths.map((path, i) => (
							<PathPreviewCard key={path.id} path={path} index={i} />
						))}
					</div>
				</div>
			</section>

			{/* Interactive Demo */}
			<section id="demo" className="py-20 relative">
				<div className="container mx-auto px-4">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.8 }}
						className="text-center mb-12"
					>
						<h2 className="text-3xl md:text-4xl mb-4">Try a Lesson</h2>
						<p className="text-xl text-gray-400">Experience our interactive learning format</p>
					</motion.div>

					<InteractiveDemo />
				</div>
			</section>

			{/* Curriculum Preview */}
			<section className="py-20 relative">
				<div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#39e6ff]/5 to-transparent" />
				<div className="container mx-auto px-4 relative z-10">
					<CurriculumPreview />
				</div>
			</section>

			{/* Testimonials */}
			<section className="py-20 relative">
				<div className="container mx-auto px-4">
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true }}
						transition={{ duration: 0.8 }}
						className="text-center mb-12"
					>
						<h2 className="text-3xl md:text-4xl mb-4">Student Success Stories</h2>
						<p className="text-xl text-gray-400">Hear from learners who transformed their careers</p>
					</motion.div>

					<TestimonialCarousel />
				</div>
			</section>

			{/* Final CTA */}
			<section className="py-20 relative overflow-hidden">
				<motion.div 
					className="absolute inset-0"
					animate={{
						background: [
							'radial-gradient(circle at 50% 50%, rgba(0,255,159,0.15) 0%, transparent 70%)',
							'radial-gradient(circle at 50% 50%, rgba(57,230,255,0.15) 0%, transparent 70%)',
							'radial-gradient(circle at 50% 50%, rgba(0,255,159,0.15) 0%, transparent 70%)',
						],
					}}
					transition={{ duration: 8, repeat: Infinity }}
				/>
				<div className="container mx-auto px-4 text-center relative z-10">
					<motion.div
						initial={{ opacity: 0, scale: 0.9 }}
						whileInView={{ opacity: 1, scale: 1 }}
						viewport={{ once: true }}
						transition={{ duration: 0.8 }}
					>
						<h2 className="text-3xl md:text-5xl mb-6">
							Ready to Start Your Journey?
						</h2>
						<p className="text-xl text-gray-300 mb-8">
							Join our community and unlock your potential today.
						</p>

						<motion.button
							whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(0,255,159,0.5)' }}
							whileTap={{ scale: 0.95 }}
							onClick={handleStartLearning}
							className="group px-12 py-5 bg-[#00ff9f] hover:bg-[#00ff9f]/90 text-[#0a1738] rounded-lg text-xl transition-all relative overflow-hidden"
						>
							<motion.div
								className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
								animate={{ x: ['-100%', '200%'] }}
								transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
							/>
							<span className="relative z-10 flex items-center justify-center gap-2">
								{user ? 'Continue Learning' : 'Get Started Free'}
								<motion.span
									animate={{ x: [0, 5, 0] }}
									transition={{ duration: 1.5, repeat: Infinity }}
								>
									→
								</motion.span>
							</span>
						</motion.button>
					</motion.div>
				</div>
			</section>
		</div>
	);
}
