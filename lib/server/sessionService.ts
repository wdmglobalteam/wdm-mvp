/**
 * --- filename: lib/server/sessionService.ts ---
 * Phase: 9
 * Status: Modified
 * Changes: Added JSDoc, stricter types, explicit return types
 */

import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { cookies } from 'next/headers';

export const SESSION_COOKIE_NAME = 'wdm_session';
export const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days in ms

export interface CreateSessionParams {
	userId: string;
	ipAddress?: string;
	userAgent?: string;
}

export interface ValidateSessionResult {
	valid: boolean;
	userId?: string;
	sessionId?: string;
}

export interface UserWithRole {
	userId: string;
	email: string;
	role: string;
}

/**
 * Edge-compatible token hashing using Web Crypto API
 * 
 * @param token - The raw session token to hash
 * @returns Promise<string> - SHA-256 hash of the token in hexadecimal format
 * 
 * @example
 * const hash = await hashToken('raw-token-123');
 * // Returns: 'a1b2c3d4...'
 */
async function hashToken(token: string): Promise<string> {
	const encoder = new TextEncoder();
	const data = encoder.encode(token);
	const hashBuffer = await crypto.subtle.digest('SHA-256', data);
	const hashArray = Array.from(new Uint8Array(hashBuffer));
	return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Edge-compatible secure token generation
 * 
 * @returns string - Cryptographically secure random token (64 hex characters)
 * 
 * @example
 * const token = generateToken();
 * // Returns: '1a2b3c4d...' (64 characters)
 */
function generateToken(): string {
	const array = new Uint8Array(32);
	crypto.getRandomValues(array);
	return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

class SessionService {
	private supabase = getSupabaseAdmin();

	/**
	 * Creates a new session in the database
	 * 
	 * @param params - Session creation parameters
	 * @returns Promise<string> - The raw session token (store in HttpOnly cookie)
	 * @throws Error if session creation fails
	 * 
	 * @example
	 * const token = await sessionService.createSession({
	 *   userId: 'user-123',
	 *   ipAddress: '192.168.1.1',
	 *   userAgent: 'Mozilla/5.0...'
	 * });
	 */
	async createSession(params: CreateSessionParams): Promise<string> {
		const { userId, ipAddress, userAgent } = params;
		const sessionToken = generateToken();
		const tokenHash = await hashToken(sessionToken);
		const expiresAt = new Date(Date.now() + SESSION_DURATION);

		const { error } = await this.supabase.from('auth_sessions').insert({
			user_id: userId,
			token_hash: tokenHash,
			expires_at: expiresAt.toISOString(),
			ip_address: ipAddress,
			user_agent: userAgent,
		});

		if (error) {
			console.error('[SessionService] Failed to create session:', error);
			throw new Error('Failed to create session');
		}

		return sessionToken;
	}

	/**
	 * Validates a session token against the database
	 * 
	 * @param token - The raw session token to validate
	 * @returns Promise<ValidateSessionResult> - Validation result with user ID if valid
	 * 
	 * @example
	 * const result = await sessionService.validateSession(token);
	 * if (result.valid) {
	 *   console.log('User ID:', result.userId);
	 * }
	 */
	async validateSession(token: string): Promise<ValidateSessionResult> {
		if (!token) {
			return { valid: false };
		}

		try {
			const tokenHash = await hashToken(token);
			const { data: session, error } = await this.supabase
				.from('auth_sessions')
				.select('id, user_id, expires_at')
				.eq('token_hash', tokenHash)
				.gte('expires_at', new Date().toISOString())
				.single();

			if (error || !session) {
				console.error('[SessionService] Session validation failed:', error?.message);
				return { valid: false };
			}

			// Update last used timestamp
			await this.supabase
				.from('auth_sessions')
				.update({ last_used_at: new Date().toISOString() })
				.eq('id', session.id);

			return { valid: true, userId: session.user_id, sessionId: session.id };
		} catch (err) {
			console.error('[SessionService] Session validation error:', err);
			return { valid: false };
		}
	}

	/**
	 * Revokes a single session
	 * 
	 * @param token - The raw session token to revoke
	 * @returns Promise<void>
	 */
	async revokeSession(token: string): Promise<void> {
		const tokenHash = await hashToken(token);
		await this.supabase.from('auth_sessions').delete().eq('token_hash', tokenHash);
	}

	/**
	 * Revokes all sessions for a user
	 * 
	 * @param userId - The user ID whose sessions to revoke
	 * @returns Promise<void>
	 * 
	 * @example
	 * await sessionService.revokeAllUserSessions('user-123');
	 */
	async revokeAllUserSessions(userId: string): Promise<void> {
		await this.supabase.from('auth_sessions').delete().eq('user_id', userId);
	}

	/**
	 * Sets session cookie in response
	 * 
	 * @param token - The raw session token to store
	 * @returns Promise<void>
	 */
	async setSessionCookie(token: string): Promise<void> {
		const cookieStore = await cookies();
		cookieStore.set(SESSION_COOKIE_NAME, token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'strict',
			path: '/',
			maxAge: SESSION_DURATION / 1000,
		});
	}

	/**
	 * Retrieves session token from cookie
	 * 
	 * @returns Promise<string | null> - The session token or null if not found
	 */
	async getSessionToken(): Promise<string | null> {
		const cookieStore = await cookies();
		const cookie = cookieStore.get(SESSION_COOKIE_NAME);
		return cookie?.value ?? null;
	}

	/**
	 * Clears session cookie
	 * 
	 * @returns Promise<void>
	 */
	async clearSessionCookie(): Promise<void> {
		const cookieStore = await cookies();
		cookieStore.delete(SESSION_COOKIE_NAME);
	}

	/**
	 * Gets current authenticated user
	 * 
	 * @returns Promise<{ userId: string } | null> - User object or null if not authenticated
	 * 
	 * @example
	 * const user = await sessionService.getCurrentUser();
	 * if (!user) redirect('/auth');
	 */
	async getCurrentUser(): Promise<{ userId: string } | null> {
		const token = await this.getSessionToken();
		if (!token) {
			return null;
		}

		const result = await this.validateSession(token);
		if (!result.valid || !result.userId) {
			return null;
		}

		return { userId: result.userId };
	}

	/**
	 * Gets current user with role information
	 * 
	 * @returns Promise<UserWithRole | null> - User with role or null if not authenticated
	 * 
	 * @example
	 * const user = await sessionService.getUserWithRole();
	 * if (user?.role === 'admin') {
	 *   // Allow admin access
	 * }
	 */
	async getUserWithRole(): Promise<UserWithRole | null> {
		const token = await this.getSessionToken();
		if (!token) {
			console.error('[SessionService] No session token found');
			return null;
		}

		const result = await this.validateSession(token);
		if (!result.valid || !result.userId) {
			console.error('[SessionService] Session validation failed');
			return null;
		}

		// Fetch user profile with role
		const { data: profile, error } = await this.supabase
			.from('profiles')
			.select('email, role')
			.eq('id', result.userId)
			.single();

		if (error || !profile) {
			console.error('[SessionService] Failed to fetch user profile:', {
				error: error?.message,
				userId: result.userId,
			});
			return null;
		}

		return {
			userId: result.userId,
			email: profile.email ?? 'unknown',
			role: profile.role ?? 'user',
		};
	}
}

export const sessionService = new SessionService();