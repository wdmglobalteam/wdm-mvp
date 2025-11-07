/**
 * --- filename: app/api/admin/assign-role/route.ts ---
 * Phase: 2
 * Status: New
 * Purpose: API endpoint to grant/revoke admin role (super admin only)
 */

import { NextResponse } from 'next/server';
import { sessionService } from '@/lib/server/sessionService';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { auditLog } from '@/lib/server/auditLogger';

interface AssignRoleRequest {
	userId: string;
	role: 'admin' | 'user';
}

/**
 * POST /api/admin/assign-role
 * Assigns or revokes admin role for a user
 * Only accessible by existing admins
 */
export async function POST(request: Request) {
	try {
		// Verify requester is admin
		const currentUser = await sessionService.getCurrentUser();
		if (!currentUser) {
			return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
		}

		const supabase = getSupabaseAdmin();

		// Check if requester has admin role
		const { data: requesterProfile } = await supabase
			.from('profiles')
			.select('role')
			.eq('id', currentUser.userId)
			.single();

		if (requesterProfile?.role !== 'admin') {
			await auditLog({
				eventType: 'role_assignment_denied',
				userId: currentUser.userId,
				metadata: { reason: 'requester_not_admin' },
			});
			return NextResponse.json({ error: 'Forbidden - Admin access required' }, { status: 403 });
		}

		// Parse request body
		const body = (await request.json()) as AssignRoleRequest;
		const { userId, role } = body;

		if (!userId || !role) {
			return NextResponse.json({ error: 'userId and role are required' }, { status: 400 });
		}

		if (role !== 'admin' && role !== 'user') {
			return NextResponse.json({ error: 'role must be "admin" or "user"' }, { status: 400 });
		}

		// Update role
		const { error: updateError } = await supabase
			.from('profiles')
			.update({ role })
			.eq('id', userId);

		if (updateError) {
			console.error('[AssignRole] Failed to update role:', updateError);
			return NextResponse.json({ error: 'Failed to update role' }, { status: 500 });
		}

		// Audit log
		await auditLog({
			eventType: 'role_assigned',
			userId: currentUser.userId,
			metadata: {
				targetUserId: userId,
				newRole: role,
				assignedBy: currentUser.userId,
			},
		});

		return NextResponse.json({
			success: true,
			userId,
			role,
		});
	} catch (error) {
		console.error('[AssignRole] Unexpected error:', error);
		return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
	}
}