/**
 * --- filename: lib/server/auditLogger.ts ---
 * Phase: 2
 * Status: Modified
 * Purpose: Audit logging system for security events
 */

import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import type { Database, Json } from '@/types/supabase';

type AuditLogInsert = Database['public']['Tables']['audit_logs']['Insert'];

export interface AuditLogParams {
	eventType: string;
	userId?: string;
	metadata?: Record<string, unknown>;
	ipAddress?: string;
	userAgent?: string;
}

/**
 * Log security and admin events to audit_logs table
 * Never throws - failures are logged but don't block operations
 */
export async function auditLog(params: AuditLogParams): Promise<void> {
	const { eventType, userId, metadata, ipAddress, userAgent } = params;

	try {
		const supabase = getSupabaseAdmin();

		// Cast metadata to the Json type expected by the generated supabase types
		const jsonMetadata: Json | null = metadata
			? (metadata as unknown as Json)
			: null;

		const logEntry: AuditLogInsert = {
			event_type: eventType,
			user_id: userId ?? null,
			event_metadata: jsonMetadata,
			ip_address: ipAddress ?? null,
			user_agent: userAgent ?? null,
		};

		const { error } = await supabase.from('audit_logs').insert(logEntry);

		if (error) {
			console.error('[AuditLogger] Failed to write audit log:', {
				error,
				eventType,
				userId,
			});
		}
	} catch (err: unknown) {
		// Never throw - audit logging should not break app functionality
		console.error('[AuditLogger] Exception:', err);
	}
}

/**
 * Query recent audit logs (for admin dashboard)
 */
export async function getRecentAuditLogs(
	limit: number = 50
): Promise<Database['public']['Tables']['audit_logs']['Row'][]> {
	try {
		const supabase = getSupabaseAdmin();

		const { data, error } = await supabase
			.from('audit_logs')
			.select('*')
			.order('created_at', { ascending: false })
			.limit(limit);

		if (error) {
			console.error('[AuditLogger] Failed to fetch logs:', error);
			return [];
		}

		return (data ?? []) as Database['public']['Tables']['audit_logs']['Row'][];
	} catch (err: unknown) {
		console.error('[AuditLogger] Exception fetching logs:', err);
		return [];
	}
}

/**
 * Query audit logs for specific user
 */
export async function getUserAuditLogs(
	userId: string,
	limit: number = 50
): Promise<Database['public']['Tables']['audit_logs']['Row'][]> {
	try {
		const supabase = getSupabaseAdmin();

		const { data, error } = await supabase
			.from('audit_logs')
			.select('*')
			.eq('user_id', userId)
			.order('created_at', { ascending: false })
			.limit(limit);

		if (error) {
			console.error('[AuditLogger] Failed to fetch user logs:', error);
			return [];
		}

		return (data ?? []) as Database['public']['Tables']['audit_logs']['Row'][];
	} catch (err: unknown) {
		console.error('[AuditLogger] Exception fetching user logs:', err);
		return [];
	}
}

/**
 * Query audit logs by event type
 */
export async function getAuditLogsByType(
	eventType: string,
	limit: number = 50
): Promise<Database['public']['Tables']['audit_logs']['Row'][]> {
	try {
		const supabase = getSupabaseAdmin();

		const { data, error } = await supabase
			.from('audit_logs')
			.select('*')
			.eq('event_type', eventType)
			.order('created_at', { ascending: false })
			.limit(limit);

		if (error) {
			console.error('[AuditLogger] Failed to fetch logs by type:', error);
			return [];
		}

		return (data ?? []) as Database['public']['Tables']['audit_logs']['Row'][];
	} catch (err: unknown) {
		console.error('[AuditLogger] Exception fetching logs by type:', err);
		return [];
	}
}
