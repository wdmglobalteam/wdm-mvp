/**
 * --- filename: components/admin/AdminSidebar.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Admin navigation sidebar
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
	LayoutDashboard,
	BookOpen,
	Layers,
	Settings,
	BarChart3,
	FileText,
	Users,
	FolderTree,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdminSidebarProps {
	adminEmail: string;
}

const navItems = [
	{
		label: 'Dashboard',
		href: '/admin',
		icon: LayoutDashboard,
	},
	{
		label: 'Lessons',
		href: '/admin/lessons',
		icon: BookOpen,
	},
	{
		label: 'Content Tree',
		href: '/admin/content',
		icon: FolderTree,
	},
	{
		label: 'Modules',
		href: '/admin/modules',
		icon: Layers,
	},
	{
		label: 'Analytics',
		href: '/admin/analytics',
		icon: BarChart3,
	},
	{
		label: 'Users',
		href: '/admin/users',
		icon: Users,
	},
	{
		label: 'Logs',
		href: '/admin/logs',
		icon: FileText,
	},
	{
		label: 'Settings',
		href: '/admin/settings',
		icon: Settings,
	},
];

export default function AdminSidebar({ adminEmail }: AdminSidebarProps) {
	const pathname = usePathname();

	return (
		<aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
			{/* Logo/Brand */}
			<div className="p-6 border-b border-gray-800">
				<Link href="/admin" className="block">
					<h1 className="text-2xl font-bold bg-gradient-to-r from-[#00ff9f] to-[#39e6ff] bg-clip-text text-transparent">
						WDM Admin
					</h1>
					<p className="text-xs text-gray-500 mt-1">Content Management</p>
				</Link>
			</div>

			{/* Navigation */}
			<nav className="flex-1 p-4 space-y-1 overflow-y-auto">
				{navItems.map((item) => {
					const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
					const Icon = item.icon;

					return (
						<Link key={item.href} href={item.href}>
							<motion.div
								whileHover={{ x: 4 }}
								whileTap={{ scale: 0.98 }}
								className={cn(
									'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors relative',
									isActive
										? 'bg-gradient-to-r from-[#00ff9f]/20 to-[#39e6ff]/20 text-white'
										: 'text-gray-400 hover:text-white hover:bg-gray-800'
								)}
							>
								{isActive && (
									<motion.div
										layoutId="activeTab"
										className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#00ff9f] to-[#39e6ff] rounded-r"
										transition={{ type: 'spring', stiffness: 500, damping: 30 }}
									/>
								)}
								<Icon className="w-5 h-5 flex-shrink-0" />
								<span>{item.label}</span>
							</motion.div>
						</Link>
					);
				})}
			</nav>

			{/* User info */}
			<div className="p-4 border-t border-gray-800">
				<div className="flex items-center gap-3 px-3 py-2 bg-gray-800 rounded-lg">
					<div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#00ff9f] to-[#39e6ff] flex items-center justify-center text-black font-bold text-sm">
						{adminEmail.charAt(0).toUpperCase()}
					</div>
					<div className="flex-1 min-w-0">
						<p className="text-xs text-gray-400 truncate">{adminEmail}</p>
						<p className="text-xs text-gray-600">Admin</p>
					</div>
				</div>
			</div>
		</aside>
	);
}