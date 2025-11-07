/**
 * --- filename: app/api/auth/callback/route.ts ---
 * Phase: 3 - FIXED FOR NEXT.JS 15
 * Status: Modified
 * Purpose: Handle OAuth callback with async cookies
 */

import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';
import { sessionService } from '@/lib/server/sessionService';

export async function GET(request: NextRequest) {
	const requestUrl = new URL(request.url);
	const code = requestUrl.searchParams.get('code');
	const origin = requestUrl.origin;

	console.log('[OAuth Callback] Received request:', {
		code: code ? 'present' : 'missing',
		origin,
		url: requestUrl.href,
	});

	if (!code) {
		console.error('[OAuth Callback] No code parameter');
		return NextResponse.redirect(new URL('/auth?error=no_code', origin));
	}

	try {
		// ✅ CRITICAL: Await cookies() before use
		const cookieStore = await cookies();

		// ✅ Create Supabase client with SAME cookie handling as google route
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
							const value = cookie?.value ?? null;
							console.log('[OAuth Callback] Storage getItem:', { key, found: !!value });
							return value;
						},
						setItem: async (key: string, value: string) => {
							console.log('[OAuth Callback] Storage setItem:', key);
							cookieStore.set(key, value, {
								path: '/',
								maxAge: 60 * 60 * 24 * 7, // 7 days
								sameSite: 'lax',
								secure: process.env.NODE_ENV === 'production',
							});
						},
						removeItem: async (key: string) => {
							console.log('[OAuth Callback] Storage removeItem:', key);
							cookieStore.delete(key);
						},
					},
				},
			}
		);

		console.log('[OAuth Callback] Attempting code exchange');

		// Exchange OAuth code for session
		const { data, error } = await supabase.auth.exchangeCodeForSession(code);

		if (error) {
			console.error('[OAuth Callback] Code exchange error:', {
				message: error.message,
				status: error.status,
				code: error.code,
			});
			return NextResponse.redirect(
				new URL(`/auth?error=${encodeURIComponent(error.message)}`, origin)
			);
		}

		if (!data.user) {
			console.error('[OAuth Callback] No user in response');
			return NextResponse.redirect(new URL('/auth?error=no_user', origin));
		}

		console.log('[OAuth Callback] Code exchange successful:', {
			userId: data.user.id,
			email: data.user.email,
		});

		// Create our custom session token
		const sessionToken = await sessionService.createSession({
			userId: data.user.id,
			ipAddress: request.headers.get('x-forwarded-for') ?? undefined,
			userAgent: request.headers.get('user-agent') ?? undefined,
		});

		console.log('[OAuth Callback] Session token created');

		// Check if profile exists (first-time Google user)
		const { data: existingProfile, error: profileError } = await supabase
			.from('profiles')
			.select('id, registration_completed, payment_status')
			.eq('id', data.user.id)
			.single();

		if (profileError && profileError.code !== 'PGRST116') {
			console.error('[OAuth Callback] Profile query error:', profileError);
		}

		let redirectUrl = '/dashboard';

		if (!existingProfile) {
			console.log('[OAuth Callback] First-time user, creating profile');

			const { error: createProfileError } = await supabase.from('profiles').insert({
				id: data.user.id,
				email: data.user.email!.toLowerCase(),
				full_name: data.user.user_metadata?.full_name ?? data.user.user_metadata?.name ?? null,
				avatar_url: data.user.user_metadata?.avatar_url ?? null,
				email_verified: true,
				email_verified_at: new Date().toISOString(),
				registration_completed: false,
				registration_step: 0,
				payment_status: 'unpaid',
				role: 'user',
			});

			if (createProfileError) {
				console.error('[OAuth Callback] Profile creation error:', createProfileError);
			}

			redirectUrl = '/onboarding';
		} else if (!existingProfile.registration_completed) {
			console.log('[OAuth Callback] User needs to complete onboarding');
			redirectUrl = '/onboarding';
		} else if (existingProfile.payment_status !== 'paid') {
			console.log('[OAuth Callback] User needs to complete payment');
			redirectUrl = '/paywall';
		}

		console.log('[OAuth Callback] Redirecting to:', redirectUrl);

		// Set session cookie and redirect
		const response = NextResponse.redirect(new URL(redirectUrl, origin));
		
		cookieStore.set('wdm_session', sessionToken, {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'strict',
			path: '/',
			maxAge: 7 * 24 * 60 * 60,
		});

		return response;
	} catch (err) {
		console.error('[OAuth Callback] Unexpected error:', err);
		return NextResponse.redirect(new URL('/auth?error=callback_failed', origin));
	}
}