/**
 * --- filename: components/dashboard/DashboardShell.tsx ---
 * Phase: 6
 * Status: Modified
 * Changes: Added mobile navigation, responsive layout improvements
 */

'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { PathWithHierarchy, Enrollment } from '@/types/supabase';
import PathOverviewCard from './PathOverviewCard';
import ContinueLearningCTA from './ContinueLearningCTA';
import JourneyMap from './JourneyMap';
import { GlowCard } from '@/components/ui/GlowCard';
import { Home, User, Settings, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useIsMobile } from '@/lib/hooks/useMediaQuery';
import MobileNavBar from '@/components/MobileNavBar';
import BottomSheet from '@/components/ui/BottomSheet';

interface DashboardShellProps {
	hierarchy: PathWithHierarchy;
	enrollment: Enrollment;
	userId: string;
	allowedLessonByModule?: Record<string, string | null>;
}

export default function DashboardShell({
	hierarchy,
	enrollment,
	userId,
	allowedLessonByModule = {},
}: DashboardShellProps) {
	const router = useRouter();
	const isMobile = useIsMobile();
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

	// Calculate stats
	const { totalLessons, completedLessons, nextLessonUrl, currentModuleName, currentLessonTitle } =
		useMemo(() => {
			let total = 0;
			const completed = 0;
			let nextUrl: string | null = null;
			let moduleName: string | undefined;
			let lessonTitle: string | undefined;

			for (const pillar of hierarchy.pillars) {
				for (const realm of pillar.realms) {
					for (const moduleItem of realm.modules) {
						total += moduleItem.lessons.length;
						const nextLessonId = allowedLessonByModule[moduleItem.id];

						// Find next lesson to continue
						if (!nextUrl && nextLessonId) {
							nextUrl = `/module/${moduleItem.id}/lesson/${nextLessonId}`;
							moduleName = moduleItem.name;
							const lesson = moduleItem.lessons.find((l) => l.id === nextLessonId);
							lessonTitle = lesson?.title;
						}
					}
				}
			}

			return {
				totalLessons: total,
				completedLessons: completed,
				nextLessonUrl: nextUrl,
				currentModuleName: moduleName,
				currentLessonTitle: lessonTitle,
			};
		}, [hierarchy, allowedLessonByModule]);

	return (
		<div className="min-h-screen bg-gray-950 text-white pb-20 md:pb-0">
			{/* Top navigation */}
			<nav className="border-b border-gray-800/50 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-40">
				<div className="container mx-auto px-4 md:px-6 py-3 md:py-4">
					<div className="flex items-center justify-between">
						{/* Logo */}
						<Link href="/dashboard">
							<h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-[#00ff9f] to-[#39e6ff] bg-clip-text text-transparent">
								WDM PathMastery
							</h1>
						</Link>

						{/* Desktop Navigation links */}
						<div className="hidden md:flex items-center gap-6">
							<Link
								href="/dashboard"
								className="flex items-center gap-2 text-white font-medium hover:text-[#00ff9f] transition-colors"
							>
								<Home className="w-4 h-4" />
								Dashboard
							</Link>
							<Link
								href="/profile"
								className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
							>
								<User className="w-4 h-4" />
								Profile
							</Link>
							<Link
								href="/settings"
								className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
							>
								<Settings className="w-4 h-4" />
								Settings
							</Link>
						</div>

						{/* Mobile menu button */}
						<button
							onClick={() => setMobileMenuOpen(true)}
							className="md:hidden p-2 rounded-lg hover:bg-gray-800 transition-colors"
						>
							<Menu className="w-6 h-6 text-gray-400" />
						</button>

						{/* Desktop User avatar */}
						<div className="hidden md:flex items-center gap-3">
							<div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00ff9f] to-[#39e6ff] flex items-center justify-center text-black font-bold">
								{userId.charAt(0).toUpperCase()}
							</div>
						</div>
					</div>
				</div>
			</nav>

			{/* Mobile menu bottom sheet */}
			<BottomSheet isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} title="Menu">
				<div className="space-y-4 py-4">
					<Link
						href="/profile"
						onClick={() => setMobileMenuOpen(false)}
						className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-800 transition-colors"
					>
						<User className="w-6 h-6 text-[#00ff9f]" />
						<div>
							<p className="font-semibold">Profile</p>
							<p className="text-sm text-gray-400">View your profile</p>
						</div>
					</Link>
					<Link
						href="/settings"
						onClick={() => setMobileMenuOpen(false)}
						className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-800 transition-colors"
					>
						<Settings className="w-6 h-6 text-[#39e6ff]" />
						<div>
							<p className="font-semibold">Settings</p>
							<p className="text-sm text-gray-400">Manage preferences</p>
						</div>
					</Link>
				</div>
			</BottomSheet>

			{/* Main content */}
			<main className="container mx-auto px-4 md:px-6 py-6 md:py-8 max-w-7xl">
				<div className="space-y-6 md:space-y-8">
					{/* Path Overview Card */}
					<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
						<PathOverviewCard
							path={hierarchy}
							enrollment={enrollment}
							totalLessons={totalLessons}
							completedLessons={completedLessons}
						/>
					</motion.div>

					{/* Continue Learning CTA */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.1 }}
					>
						<ContinueLearningCTA
							nextLessonUrl={nextLessonUrl}
							currentModuleName={currentModuleName}
							currentLessonTitle={currentLessonTitle}
						/>
					</motion.div>

					{/* Journey Map */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.2 }}
					>
						<JourneyMap hierarchy={hierarchy} allowedLessonByModule={allowedLessonByModule} />
					</motion.div>

					{/* Coming Soon Paths */}
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.3 }}
					>
						<h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">More Paths Coming Soon</h2>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
							{[
								{
									name: 'Backend Development',
									description: 'Master server-side programming and databases',
									color: 'blue',
								},
								{
									name: 'Full-Stack Projects',
									description: 'Build complete applications from scratch',
									color: 'purple',
								},
								{
									name: 'Advanced JavaScript',
									description: 'Deep dive into modern JavaScript patterns',
									color: 'cyan',
								},
							].map((path, index) => (
								<motion.div
									key={path.name}
									initial={{ opacity: 0, y: 20 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: 0.4 + index * 0.1 }}
								>
									<GlowCard
										glowColor={path.color as 'blue' | 'purple' | 'cyan'}
										hover={false}
										className="p-4 md:p-6 relative overflow-hidden"
									>
										{/* Blur overlay */}
										<div className="absolute inset-0 backdrop-blur-sm bg-gray-900/60 z-10" />

										{/* Content */}
										<div className="relative z-0">
											<h3 className="text-lg md:text-xl font-bold mb-2">{path.name}</h3>
											<p className="text-gray-400 text-sm mb-4">{path.description}</p>
											<span className="inline-block px-3 py-1 bg-gray-800 border border-gray-700 rounded-full text-xs font-semibold text-gray-400">
												Coming Soon
											</span>
										</div>

										{/* "Coming Soon" badge */}
										<div className="absolute top-2 md:top-4 right-2 md:right-4 z-20">
											<motion.div
												animate={{ rotate: [0, 5, -5, 0] }}
												transition={{ duration: 2, repeat: Infinity }}
												className="px-2 md:px-3 py-1 bg-gradient-to-r from-[#00ff9f] to-[#39e6ff] rounded-full text-xs font-bold text-black"
											>
												SOON
											</motion.div>
										</div>
									</GlowCard>
								</motion.div>
							))}
						</div>
					</motion.div>
				</div>
			</main>

			{/* Mobile bottom navigation */}
			{isMobile && <MobileNavBar />}
		</div>
	);
}