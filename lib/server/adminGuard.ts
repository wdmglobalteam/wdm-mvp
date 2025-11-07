/**
 * --- filename: lib/server/adminGuard.ts ---
 * Phase: 2 - FIXED
 * Status: Modified
 * Changes: Use admin client instead of server client to avoid async cookies issue
 */

import { redirect } from 'next/navigation';
import { sessionService } from '@/lib/server/sessionService';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { auditLog } from '@/lib/server/auditLogger';

export interface AdminGuardResult {
	userId: string;
	email: string;
	role: string;
}

/**
 * Server-side admin guard for page components
 * Verifies user session AND admin role
 * Redirects to appropriate page if unauthorized
 */
export async function requireAdmin(
	redirectTo: string = '/dashboard?error=unauthorized'
): Promise<AdminGuardResult> {
	// Check session
	const currentUser = await sessionService.getCurrentUser();

	if (!currentUser) {
		console.log('[AdminGuard] No current user found');
		await auditLog({
			eventType: 'admin_access_denied_no_session',
			metadata: { reason: 'no_session' },
		});
		redirect('/auth');
	}

	// Use admin client to avoid async cookies issues
	const supabase = getSupabaseAdmin();

	// Fetch user profile with role
	const { data: profile, error } = await supabase
		.from('profiles')
		.select('role, email')
		.eq('id', currentUser.userId)
		.single();

	if (error) {
		console.error('[AdminGuard] Failed to fetch profile:', {
			error: error.message,
			code: error.code,
			details: error.details,
			userId: currentUser.userId,
		});
		await auditLog({
			eventType: 'admin_access_denied_profile_error',
			userId: currentUser.userId,
			metadata: { error: error.message, reason: 'profile_fetch_failed' },
		});
		redirect(redirectTo);
	}

	if (!profile) {
		console.error('[AdminGuard] Profile not found for user:', currentUser.userId);
		await auditLog({
			eventType: 'admin_access_denied_profile_not_found',
			userId: currentUser.userId,
			metadata: { reason: 'profile_not_found' },
		});
		redirect(redirectTo);
	}

	// Verify admin role
	if (profile.role !== 'admin') {
		console.warn('[AdminGuard] Non-admin attempted admin access:', {
			userId: currentUser.userId,
			role: profile.role,
			email: profile.email,
		});
		await auditLog({
			eventType: 'admin_access_denied_insufficient_role',
			userId: currentUser.userId,
			metadata: {
				actualRole: profile.role,
				requiredRole: 'admin',
				email: profile.email,
			},
		});
		redirect(redirectTo);
	}

	// ✅ User is admin
	console.log('[AdminGuard] Admin access granted:', {
		userId: currentUser.userId,
		email: profile.email,
	});

	await auditLog({
		eventType: 'admin_access_granted',
		userId: currentUser.userId,
		metadata: {
			email: profile.email,
			role: profile.role,
		},
	});

	return {
		userId: currentUser.userId,
		email: profile.email ?? 'unknown',
		role: profile.role,
	};
}

/**
 * Check if current user is admin (without redirecting)
 */
export async function checkIsAdmin(): Promise<AdminGuardResult | null> {
	try {
		const currentUser = await sessionService.getCurrentUser();
		if (!currentUser) return null;

		const supabase = getSupabaseAdmin();
		const { data: profile } = await supabase
			.from('profiles')
			.select('role, email')
			.eq('id', currentUser.userId)
			.single();

		if (!profile || profile.role !== 'admin') {
			return null;
		}

		return {
			userId: currentUser.userId,
			email: profile.email ?? 'unknown',
			role: profile.role,
		};
	} catch (err) {
		console.error('[AdminGuard] checkIsAdmin error:', err);
		return null;
	}
}