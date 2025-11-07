/**
 * --- filename: app/admin/layout.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Admin layout with sidebar navigation
 */

import { requireAdmin } from '@/lib/server/adminGuard';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';

export default async function AdminLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	// Server-side admin verification
	const admin = await requireAdmin();

	return (
		<div className="min-h-screen bg-gray-950 text-white flex">
			{/* Sidebar */}
			<AdminSidebar adminEmail={admin.email} />

			{/* Main content area */}
			<div className="flex-1 flex flex-col">
				{/* Header */}
				<AdminHeader adminEmail={admin.email} />

				{/* Page content */}
				<main className="flex-1 overflow-auto">
					{children}
				</main>
			</div>
		</div>
	);
}