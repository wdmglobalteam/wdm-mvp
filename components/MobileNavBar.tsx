/**
 * --- filename: components/MobileNavBar.tsx ---
 * Phase: 6
 * Status: New
 * Purpose: Mobile bottom navigation bar (thumb-friendly)
 */

'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Home, User, Settings, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MobileNavBar() {
	const pathname = usePathname();

	const navItems = [
		{
			label: 'Home',
			href: '/dashboard',
			icon: Home,
		},
		{
			label: 'Learn',
			href: '/dashboard',
			icon: BookOpen,
		},
		{
			label: 'Profile',
			href: '/profile',
			icon: User,
		},
		{
			label: 'Settings',
			href: '/settings',
			icon: Settings,
		},
	];

	return (
		<nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-gray-900/95 backdrop-blur-lg border-t border-gray-800/50">
			<div className="flex items-center justify-around px-2 py-2 safe-area-inset-bottom">
				{navItems.map((item) => {
					const isActive = pathname === item.href;
					const Icon = item.icon;

					return (
						<Link key={item.href} href={item.href} className="flex-1 relative">
							<motion.button
								whileTap={{ scale: 0.9 }}
								className={cn(
									'flex flex-col items-center justify-center w-full py-2 rounded-xl transition-colors',
									isActive ? 'text-[#00ff9f]' : 'text-gray-400'
								)}
							>
								{isActive && (
									<motion.div
										layoutId="mobileNavActive"
										className="absolute inset-0 bg-[#00ff9f]/10 rounded-xl"
										transition={{ type: 'spring', stiffness: 500, damping: 30 }}
									/>
								)}
								<Icon className={cn('w-6 h-6 relative z-10', isActive && 'drop-shadow-glow')} />
								<span className="text-xs mt-1 font-medium relative z-10">{item.label}</span>
							</motion.button>
						</Link>
					);
				})}
			</div>
		</nav>
	);
}