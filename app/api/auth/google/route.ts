/**
 * --- filename: app/api/auth/google/route.ts ---
 * Phase: 3 - FIXED FOR NEXT.JS 15
 * Status: Modified
 * Purpose: Initiate Google OAuth with async cookies
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';

export async function GET(request: NextRequest) {
	try {
		// ✅ Await cookies before use
		const cookieStore = await cookies();
		
		// ✅ Create Supabase client with manual cookie handling
		const supabase = createClient<Database>(
			process.env.NEXT_PUBLIC_SUPABASE_URL!,
			process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
			{
				auth: {
					flowType: 'pkce',
					detectSessionInUrl: false,
					persistSession: true,
					storage: {
						getItem: async (key: string) => {
							const cookie = cookieStore.get(key);
							return cookie?.value ?? null;
						},
						setItem: async (key: string, value: string) => {
							cookieStore.set(key, value, {
								path: '/',
								maxAge: 60 * 60, // 1 hour for PKCE verifier
								sameSite: 'lax',
								secure: process.env.NODE_ENV === 'production',
							});
						},
						removeItem: async (key: string) => {
							cookieStore.delete(key);
						},
					},
				},
			}
		);
		
		const callbackUrl = new URL('/api/auth/callback', request.nextUrl.origin).toString();

		console.log('[GoogleAuth] Initiating OAuth with callback:', callbackUrl);

		const { data, error } = await supabase.auth.signInWithOAuth({
			provider: 'google',
			options: {
				redirectTo: callbackUrl,
				queryParams: {
					access_type: 'offline',
					prompt: 'consent',
				},
			},
		});

		if (error) {
			console.error('[GoogleAuth] OAuth initiation error:', error);
			return NextResponse.redirect(
				new URL(`/auth?error=${encodeURIComponent('Google sign-in failed')}`, request.nextUrl.origin)
			);
		}

		if (data.url) {
			console.log('[GoogleAuth] Redirecting to Google:', data.url);
			return NextResponse.redirect(data.url);
		}

		return NextResponse.redirect(new URL('/auth?error=oauth_failed', request.nextUrl.origin));
	} catch (err) {
		console.error('[GoogleAuth] Unexpected error:', err);
		return NextResponse.redirect(
			new URL('/auth?error=server_error', request.nextUrl.origin)
		);
	}
}