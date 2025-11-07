/**
 * --- filename: components/admin/AdminHeader.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Admin top header bar
 */

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Plus, ArrowLeft } from 'lucide-react';
import { LoadingButton } from '@/components/ui/LoadingButton';

interface AdminHeaderProps {
	adminEmail: string;
}

export default function AdminHeader({ adminEmail }: AdminHeaderProps) {
	const pathname = usePathname();

	// Determine page title from pathname
	const getPageTitle = () => {
		if (pathname === '/admin') return 'Dashboard';
		if (pathname.startsWith('/admin/lessons')) return 'Lessons';
		if (pathname.startsWith('/admin/content')) return 'Content Tree';
		if (pathname.startsWith('/admin/modules')) return 'Modules';
		if (pathname.startsWith('/admin/analytics')) return 'Analytics';
		if (pathname.startsWith('/admin/users')) return 'Users';
		if (pathname.startsWith('/admin/logs')) return 'Audit Logs';
		if (pathname.startsWith('/admin/settings')) return 'Settings';
		return 'Admin Panel';
	};

	const showBackButton = pathname !== '/admin';
	const showCreateButton = pathname === '/admin/lessons' || pathname === '/admin';

	return (
		<header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
			<div className="flex items-center justify-between">
				{/* Left: Title */}
				<div className="flex items-center gap-4">
					{showBackButton && (
						<Link href="/admin">
							<motion.button
								whileHover={{ scale: 1.05 }}
								whileTap={{ scale: 0.95 }}
								className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
							>
								<ArrowLeft className="w-5 h-5 text-gray-400" />
							</motion.button>
						</Link>
					)}
					<div>
						<h2 className="text-2xl font-bold">{getPageTitle()}</h2>
						<p className="text-sm text-gray-500 mt-0.5">
							{pathname === '/admin' && 'Overview and quick actions'}
							{pathname === '/admin/lessons' && 'Manage all lessons'}
							{pathname === '/admin/content' && 'Content hierarchy view'}
						</p>
					</div>
				</div>

				{/* Right: Actions */}
				<div className="flex items-center gap-3">
					<Link href="/dashboard">
						<motion.button
							whileHover={{ scale: 1.02 }}
							whileTap={{ scale: 0.98 }}
							className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
						>
							View as Student
						</motion.button>
					</Link>

					{showCreateButton && (
						<Link href="/admin/lesson/new">
							<LoadingButton variant="primary" size="md">
								<Plus className="w-4 h-4 mr-2" />
								New Lesson
							</LoadingButton>
						</Link>
					)}
				</div>
			</div>
		</header>
	);
}