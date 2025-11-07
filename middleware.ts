/**
 * --- filename: middleware.ts ---
 * Phase: 2 - FIXED
 * Status: Modified
 * Changes: Removed crypto dependency, simplified admin checks for Edge Runtime
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

/**
 * Public routes that do not require authentication.
 */
const PUBLIC_PATHS = [
	'/',
	'/auth',
	'/forgot-password',
	'/reset-password',
	'/auth/verify',
	'/paywall',
	'/paywall/success',
	'/explore',
];

/**
 * Utility: Safe client IP extractor for middleware logs
 */
function getClientIp(req: NextRequest): string {
	const xff = req.headers.get('x-forwarded-for');
	if (xff) {
		const first = xff.split(',')[0].trim();
		if (first) return first;
	}

	const realIp = req.headers.get('x-real-ip');
	if (realIp) return realIp;

	return 'unknown';
}

/**
 * Create a lightweight Supabase client for middleware (Edge Runtime compatible)
 */
function createMiddlewareSupabaseClient() {
	return createClient(
		process.env.NEXT_PUBLIC_SUPABASE_URL!,
		process.env.SUPABASE_SERVICE_ROLE_KEY!, // Use service role for admin checks
		{
			auth: {
				persistSession: false,
				autoRefreshToken: false,
			},
		}
	);
}

/**
 * Middleware for session-based authentication + admin protection.
 */
export async function middleware(req: NextRequest) {
	const path = req.nextUrl.pathname;

	// ===== STEP 1: Allow public paths =====
	if (PUBLIC_PATHS.some((publicPath) => path === publicPath || path.startsWith(publicPath))) {
		return NextResponse.next();
	}

	// ===== STEP 2: Allow all API routes =====
	if (path.startsWith('/api/')) {
		return NextResponse.next();
	}

	// ===== STEP 3: Allow static assets =====
	if (
		path.startsWith('/_next/') ||
		path.startsWith('/static/') ||
		path.match(/\.(svg|png|jpg|jpeg|gif|webp|ico|css|js)$/)
	) {
		return NextResponse.next();
	}

	// ===== STEP 4: Check for session cookie =====
	const sessionCookie = req.cookies.get('wdm_session')?.value;

	if (!sessionCookie) {
		const returnUrl = encodeURIComponent(path + req.nextUrl.search);
		return NextResponse.redirect(new URL(`/auth?returnUrl=${returnUrl}`, req.url));
	}

	const clientIp = getClientIp(req);

	// ===== STEP 5: ADMIN ROUTE PROTECTION =====
	if (path.startsWith('/admin')) {
		try {
			const supabase = createMiddlewareSupabaseClient();

			// Get session from auth_sessions table using custom session
			const { data: sessionData, error: sessionError } = await supabase
				.from('auth_sessions')
				.select('user_id')
				.eq('token_hash', await hashToken(sessionCookie))
				.gte('expires_at', new Date().toISOString())
				.single();

			if (sessionError || !sessionData) {
				console.warn('[Middleware] Invalid session for admin access:', {
					path,
					ip: clientIp,
				});
				return NextResponse.redirect(new URL('/auth?error=session_invalid', req.url));
			}

			// Verify admin role from database
			const { data: profile, error: profileError } = await supabase
				.from('profiles')
				.select('role')
				.eq('id', sessionData.user_id)
				.single();

			if (profileError || !profile) {
				console.error('[Middleware] Failed to fetch profile:', {
					error: profileError,
					userId: sessionData.user_id,
				});
				return NextResponse.redirect(new URL('/dashboard?error=profile_error', req.url));
			}

			// Check admin role
			if (profile.role !== 'admin') {
				console.warn('[Middleware] Unauthorized admin access attempt:', {
					userId: sessionData.user_id,
					role: profile.role,
					path,
					ip: clientIp,
				});

				return NextResponse.redirect(
					new URL('/dashboard?error=unauthorized_admin_access', req.url)
				);
			}

			// ✅ Admin access granted
			console.log('[Middleware] Admin access granted:', {
				userId: sessionData.user_id,
				path,
			});
		} catch (err) {
			console.error('[Middleware] Admin check exception:', err);
			return NextResponse.redirect(new URL('/auth?error=server_error', req.url));
		}
	}

	// ===== STEP 6: Session exists → allow =====
	return NextResponse.next();
}

/**
 * Edge-compatible token hashing using Web Crypto API
 * (replaces Node.js crypto module)
 */
async function hashToken(token: string): Promise<string> {
	const encoder = new TextEncoder();
	const data = encoder.encode(token);
	const hashBuffer = await crypto.subtle.digest('SHA-256', data);
	const hashArray = Array.from(new Uint8Array(hashBuffer));
	return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const config = {
	matcher: [
		'/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)',
	],
};