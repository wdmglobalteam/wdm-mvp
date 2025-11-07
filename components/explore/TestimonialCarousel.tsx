/**
 * --- filename: components/explore/TestimonialCarousel.tsx ---
 * Phase: 7
 * Status: Upgraded - Sophisticated carousel with neon aesthetics
 * Purpose: Auto-scrolling testimonials with constellation-style design
 */

'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Quote, Sparkles } from 'lucide-react';

const testimonials = [
	{
		id: 1,
		name: 'Aisha Mohammed',
		role: 'Frontend Developer at TechHub',
		avatar: '👩‍💻',
		rating: 5,
		text: "WDM PathMastery transformed my career. The structured approach and hands-on projects gave me the confidence to land my dream job. I went from zero coding experience to building full applications in just 6 months!",
		achievement: 'Landed job in 6 months',
		color: '#00ff9f',
	},
	{
		id: 2,
		name: 'Ibrahim Yusuf',
		role: 'Computer Science Student, FULAFIA',
		avatar: '👨‍🎓',
		rating: 5,
		text: 'The sequential unlocking system kept me focused and motivated. Every lesson builds perfectly on the previous one. The drag-and-drop coding exercises made learning fun and interactive!',
		achievement: 'Completed 50+ lessons',
		color: '#39e6ff',
	},
	{
		id: 3,
		name: 'Fatima Hassan',
		role: 'Freelance Web Designer',
		avatar: '🎨',
		rating: 5,
		text: 'As someone who learns by doing, the interactive lessons were perfect. I could immediately apply what I learned. The instant feedback helped me correct mistakes and truly master each concept.',
		achievement: 'Built 12 projects',
		color: '#00ff9f',
	},
	{
		id: 4,
		name: 'Emeka Okafor',
		role: 'Junior Developer',
		avatar: '💼',
		rating: 5,
		text: "The curriculum is incredibly well-structured. From HTML basics to advanced JavaScript, everything flows naturally. The celebration animations after completing lessons kept me motivated throughout!",
		achievement: 'Mastered 3 pillars',
		color: '#39e6ff',
	},
];

export default function TestimonialCarousel() {
	const [currentIndex, setCurrentIndex] = useState(0);
	const [isPaused, setIsPaused] = useState(false);
	const [direction, setDirection] = useState(1);

	useEffect(() => {
		if (isPaused) return;

		const interval = setInterval(() => {
			setDirection(1);
			setCurrentIndex((prev) => (prev + 1) % testimonials.length);
		}, 5000);

		return () => clearInterval(interval);
	}, [isPaused]);

	const currentTestimonial = testimonials[currentIndex];

	const handlePrevious = () => {
		setDirection(-1);
		setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
	};

	const handleNext = () => {
		setDirection(1);
		setCurrentIndex((prev) => (prev + 1) % testimonials.length);
	};

	return (
		<div className="max-w-4xl mx-auto relative">
			{/* Floating particles */}
			<div className="absolute inset-0 pointer-events-none overflow-hidden">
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
							y: [0, -25, 0],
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

			<div
				className="relative"
				onMouseEnter={() => setIsPaused(true)}
				onMouseLeave={() => setIsPaused(false)}
			>
				{/* Main testimonial card */}
				<AnimatePresence mode="wait" custom={direction}>
					<motion.div
						key={currentTestimonial.id}
						custom={direction}
						initial={{ opacity: 0, x: direction * 100 }}
						animate={{ opacity: 1, x: 0 }}
						exit={{ opacity: 0, x: direction * -100 }}
						transition={{ duration: 0.5, ease: 'easeInOut' }}
						className="border rounded-2xl p-8 md:p-12 relative overflow-hidden backdrop-blur-sm"
						style={{
							backgroundColor: '#0d1f4a',
							borderColor: `${currentTestimonial.color}40`,
						}}
					>
						{/* Ambient glow */}
						<motion.div
							className="absolute inset-0 opacity-20"
							animate={{
								background: [
									`radial-gradient(circle at 20% 50%, ${currentTestimonial.color}30 0%, transparent 50%)`,
									`radial-gradient(circle at 80% 50%, ${currentTestimonial.color}30 0%, transparent 50%)`,
									`radial-gradient(circle at 20% 50%, ${currentTestimonial.color}30 0%, transparent 50%)`,
								],
							}}
							transition={{ duration: 8, repeat: Infinity }}
						/>

						{/* Quote icon */}
						<div className="absolute top-6 right-6 opacity-10">
							<Quote className="w-24 h-24" style={{ color: currentTestimonial.color }} />
						</div>

						{/* Sparkle decoration */}
						<motion.div
							className="absolute top-8 right-8"
							animate={{
								opacity: [0, 1, 0],
								scale: [0, 1.2, 0],
								rotate: [0, 180, 360],
							}}
							transition={{ duration: 3, repeat: Infinity }}
						>
							<Sparkles className="w-6 h-6" style={{ color: currentTestimonial.color }} />
						</motion.div>

						{/* Content */}
						<div className="relative z-10">
							{/* Avatar & Info */}
							<div className="flex items-center gap-4 mb-6">
								<motion.div 
									className="w-16 h-16 rounded-full flex items-center justify-center text-3xl relative"
									style={{ backgroundColor: '#0a1738' }}
									whileHover={{ scale: 1.1, rotate: 5 }}
								>
									<motion.div
										className="absolute inset-0 rounded-full opacity-0"
										whileHover={{ opacity: 0.3 }}
										style={{ background: currentTestimonial.color, filter: 'blur(10px)' }}
									/>
									<span className="relative z-10">{currentTestimonial.avatar}</span>
								</motion.div>
								<div>
									<h4 className="text-lg">{currentTestimonial.name}</h4>
									<p className="text-sm text-gray-400">{currentTestimonial.role}</p>
								</div>
							</div>

							{/* Rating */}
							<div className="flex items-center gap-1 mb-4">
								{Array.from({ length: currentTestimonial.rating }).map((_, i) => (
									<motion.div
										key={i}
										initial={{ scale: 0, rotate: -180 }}
										animate={{ scale: 1, rotate: 0 }}
										transition={{ delay: i * 0.1, type: 'spring' }}
									>
										<Star 
											className="w-5 h-5 fill-current" 
											style={{ color: currentTestimonial.color }}
										/>
									</motion.div>
								))}
							</div>

							{/* Testimonial text */}
							<p className="text-gray-300 text-lg leading-relaxed mb-6">
								&quot;{currentTestimonial.text}&quot;
							</p>

							{/* Achievement badge */}
							<motion.div 
								className="inline-block px-4 py-2 border rounded-full text-sm relative overflow-hidden"
								style={{
									backgroundColor: `${currentTestimonial.color}15`,
									borderColor: `${currentTestimonial.color}40`,
									color: currentTestimonial.color,
								}}
								whileHover={{ 
									scale: 1.05,
									boxShadow: `0 0 20px ${currentTestimonial.color}40`,
								}}
							>
								<motion.div
									className="absolute inset-0"
									animate={{
										background: `linear-gradient(90deg, transparent, ${currentTestimonial.color}30, transparent)`,
										x: ['-100%', '200%'],
									}}
									transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
								/>
								<span className="relative z-10 flex items-center gap-2">
									🏆 {currentTestimonial.achievement}
								</span>
							</motion.div>
						</div>

						{/* Decorative gradient */}
						<motion.div 
							className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full blur-3xl"
							style={{ background: `${currentTestimonial.color}20` }}
							animate={{
								scale: [1, 1.3, 1],
								opacity: [0.2, 0.4, 0.2],
							}}
							transition={{ duration: 4, repeat: Infinity }}
						/>
					</motion.div>
				</AnimatePresence>

				{/* Navigation dots */}
				<div className="flex items-center justify-center gap-2 mt-8">
					{testimonials.map((testimonial, index) => (
						<motion.button
							key={testimonial.id}
							onClick={() => {
								setDirection(index > currentIndex ? 1 : -1);
								setCurrentIndex(index);
							}}
							className="h-2 rounded-full transition-all"
							style={{
								width: index === currentIndex ? 32 : 8,
								backgroundColor: index === currentIndex ? testimonial.color : '#ffffff30',
							}}
							whileHover={{ 
								scale: 1.2,
								backgroundColor: testimonial.color,
							}}
							aria-label={`Go to testimonial ${index + 1}`}
						/>
					))}
				</div>

				{/* Navigation arrows */}
				<div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 flex justify-between px-4 pointer-events-none">
					<motion.button
						onClick={handlePrevious}
						className="w-10 h-10 rounded-full border flex items-center justify-center transition-all pointer-events-auto"
						style={{
							backgroundColor: '#0d1f4a',
							borderColor: `${currentTestimonial.color}40`,
							color: currentTestimonial.color,
						}}
						whileHover={{ 
							scale: 1.1,
							borderColor: currentTestimonial.color,
							boxShadow: `0 0 20px ${currentTestimonial.color}40`,
						}}
						whileTap={{ scale: 0.9 }}
						aria-label="Previous testimonial"
					>
						<span className="text-lg">←</span>
					</motion.button>
					<motion.button
						onClick={handleNext}
						className="w-10 h-10 rounded-full border flex items-center justify-center transition-all pointer-events-auto"
						style={{
							backgroundColor: '#0d1f4a',
							borderColor: `${currentTestimonial.color}40`,
							color: currentTestimonial.color,
						}}
						whileHover={{ 
							scale: 1.1,
							borderColor: currentTestimonial.color,
							boxShadow: `0 0 20px ${currentTestimonial.color}40`,
						}}
						whileTap={{ scale: 0.9 }}
						aria-label="Next testimonial"
					>
						<span className="text-lg">→</span>
					</motion.button>
				</div>
			</div>

			{/* Pause indicator */}
			<AnimatePresence>
				{isPaused && (
					<motion.div
						initial={{ opacity: 0, y: -10 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -10 }}
						className="text-center mt-4 text-sm text-gray-500 flex items-center justify-center gap-2"
					>
						<motion.div
							animate={{ scale: [1, 1.2, 1] }}
							transition={{ duration: 1, repeat: Infinity }}
						>
							⏸
						</motion.div>
						Paused • Hover away to resume
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}
