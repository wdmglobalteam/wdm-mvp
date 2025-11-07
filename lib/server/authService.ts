/**
 * --- filename: lib/server/authService.ts ---
 * Phase: 9
 * Status: Modified
 * Changes: Added JSDoc, discriminated unions, stricter types
 */

import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { validateEmail, validatePassword } from '@/lib/validators';
import { createHash, randomBytes } from 'crypto';
import { emailService } from './emailService';
import { sessionService } from './sessionService';
import { auditLog } from './auditService';

type AuthUpdatePayload = {
	email?: string;
	password?: string;
	email_confirm?: boolean;
	email_confirmed_at?: string;
};

export interface SignupParams {
	email: string;
	password: string;
	ipAddress?: string;
	userAgent?: string;
}

/**
 * Signup result with discriminated union for type safety
 */
export type SignupResult =
	| { success: true; userId: string; needsVerification: boolean }
	| { success: false; error: string; needsVerification?: boolean };

export interface LoginParams {
	email: string;
	password: string;
	ipAddress?: string;
	userAgent?: string;
}

/**
 * Login result with discriminated union
 */
export type LoginResult =
	| { success: true; sessionToken: string; userId: string }
	| { success: false; error: string; needsVerification?: boolean };

export interface VerifyEmailParams {
	token: string;
	ipAddress?: string;
	userAgent?: string;
}

export interface ResetPasswordParams {
	email: string;
	ipAddress?: string;
	userAgent?: string;
}

export interface ResetPasswordCompleteParams {
	token: string;
	newPassword: string;
	ipAddress?: string;
	userAgent?: string;
}

/**
 * Generic auth operation result
 */
export type AuthOperationResult =
	| { success: true }
	| { success: false; error: string };

class AuthService {
	private supabase = getSupabaseAdmin();

	/**
	 * Hashes a token using SHA-256
	 * 
	 * @param token - The raw token to hash
	 * @returns string - Hexadecimal hash
	 * 
	 * @private
	 */
	private hashToken(token: string): string {
		return createHash('sha256').update(token).digest('hex');
	}

	/**
	 * Generates a cryptographically secure random token
	 * 
	 * @returns string - 64-character hexadecimal token
	 * 
	 * @private
	 */
	private generateToken(): string {
		return randomBytes(32).toString('hex');
	}

	/**
	 * Registers a new user account
	 * 
	 * @param params - Signup parameters
	 * @returns Promise<SignupResult> - Discriminated union result
	 * 
	 * @example
	 * const result = await authService.signup({
	 *   email: 'user@example.com',
	 *   password: 'SecurePass123!'
	 * });
	 * 
	 * if (result.success) {
	 *   console.log('User ID:', result.userId);
	 * } else {
	 *   console.error('Error:', result.error);
	 * }
	 */
	async signup(params: SignupParams): Promise<SignupResult> {
		const { email, password, ipAddress, userAgent } = params;

		// Validate inputs
		const emailValidation = validateEmail(email);
		if (!emailValidation.valid) {
			return { success: false, error: emailValidation.error ?? 'Invalid email' };
		}

		const passwordValidation = validatePassword(password);
		if (!passwordValidation.valid) {
			return { success: false, error: passwordValidation.error ?? 'Invalid password' };
		}

		try {
			// Check if email already exists
			const { data: existingUser } = await this.supabase.auth.admin.listUsers();
			const emailExists = existingUser?.users?.some(
				(u) => u.email === email.trim().toLowerCase()
			);

			if (emailExists) {
				await auditLog({
					eventType: 'signup_failed_duplicate',
					metadata: { email: email.trim().toLowerCase(), reason: 'email_exists' },
					ipAddress,
					userAgent,
				});
				return { success: false, error: 'Email already registered' };
			}

			// Create Supabase Auth user
			const { data: authData, error: authError } = await this.supabase.auth.admin.createUser({
				email: email.trim().toLowerCase(),
				password,
				email_confirm: false,
				user_metadata: {
					email_verified: false,
				},
			});

			if (authError || !authData.user) {
				await auditLog({
					eventType: 'signup_failed',
					metadata: { email: email.trim().toLowerCase(), error: authError?.message },
					ipAddress,
					userAgent,
				});
				return { success: false, error: authError?.message || 'Failed to create account' };
			}

			const userId = authData.user.id;

			// Create profile record
			const { error: profileError } = await this.supabase.from('profiles').insert({
				id: userId,
				email: email.trim().toLowerCase(),
				email_verified: false,
				registration_step: 0,
				registration_completed: false,
				payment_status: 'unpaid',
			});

			if (profileError) {
				// Rollback: delete auth user
				await this.supabase.auth.admin.deleteUser(userId);
				return { success: false, error: 'Failed to create profile' };
			}

			// Generate verification token
			const verifyToken = this.generateToken();
			const tokenHash = this.hashToken(verifyToken);
			const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

			const { error: tokenError } = await this.supabase.from('reset_tokens').insert({
				user_id: userId,
				token_hash: tokenHash,
				token_type: 'verify',
				expires_at: expiresAt.toISOString(),
				ip_address: ipAddress,
				user_agent: userAgent,
			});

			if (tokenError) {
				console.error('Failed to create verification token:', tokenError);
			}

			// Send verification email
			try {
				await emailService.sendVerificationEmail(email, verifyToken);
			} catch (emailError) {
				console.error('Failed to send verification email:', emailError);
			}

			await auditLog({
				eventType: 'signup_success',
				userId,
				metadata: { email: email.trim().toLowerCase() },
				ipAddress,
				userAgent,
			});

			return {
				success: true,
				userId,
				needsVerification: true,
			};
		} catch (error) {
			console.error('Signup error:', error);
			return { success: false, error: 'Internal server error' };
		}
	}

	/**
	 * Verifies user email address
	 * 
	 * @param params - Verification parameters
	 * @returns Promise<AuthOperationResult> - Success or error
	 * 
	 * @example
	 * const result = await authService.verifyEmail({ token: 'abc123...' });
	 * if (result.success) {
	 *   // Redirect to login
	 * }
	 */
	async verifyEmail(params: VerifyEmailParams): Promise<AuthOperationResult> {
		const { token, ipAddress, userAgent } = params;

		try {
			const tokenHash = this.hashToken(token);

			// Find valid token
			const { data: tokenData, error: tokenError } = await this.supabase
				.from('reset_tokens')
				.select('*')
				.eq('token_hash', tokenHash)
				.eq('token_type', 'verify')
				.is('used_at', null)
				.gte('expires_at', new Date().toISOString())
				.single();

			if (tokenError || !tokenData) {
				return { success: false, error: 'Invalid or expired verification token' };
			}

			// Mark token as used
			const { error: markError } = await this.supabase
				.from('reset_tokens')
				.update({ used_at: new Date().toISOString() })
				.eq('id', tokenData.id);

			if (markError) {
				console.warn('Failed to mark token used:', markError);
			}

			// Update profile
			const { error: profileUpdateError } = await this.supabase
				.from('profiles')
				.update({
					email_verified: true,
					email_verified_at: new Date().toISOString(),
				})
				.eq('id', tokenData.user_id);

			if (profileUpdateError) {
				console.error('Failed to update profile verification:', profileUpdateError);
				return { success: false, error: 'Failed to update verification status' };
			}

			// Update Supabase Auth
			try {
				const authUpdatePayload: AuthUpdatePayload = {
					email_confirm: true,
					email_confirmed_at: new Date().toISOString(),
				};

				const { error: authUpdateError } = await this.supabase.auth.admin.updateUserById(
					tokenData.user_id,
					authUpdatePayload
				);

				if (authUpdateError) {
					console.warn('Warning: failed to update Supabase Auth email confirmation:', authUpdateError);
				}
			} catch (err) {
				console.warn('Warning: error while marking Supabase auth user confirmed:', err);
			}

			await auditLog({
				eventType: 'email_verified',
				userId: tokenData.user_id,
				ipAddress,
				userAgent,
			});

			return { success: true };
		} catch (error) {
			console.error('Verify email error:', error);
			return { success: false, error: 'Internal server error' };
		}
	}

	/**
	 * Resends email verification
	 * 
	 * @param email - User's email address
	 * @returns Promise<AuthOperationResult>
	 */
	async resendVerification(email: string): Promise<AuthOperationResult> {
		try {
			const emailTrimmed = (email || '').trim().toLowerCase();

			const emailValidation = validateEmail(emailTrimmed);
			if (!emailValidation.valid) {
				return { success: false, error: emailValidation.error ?? 'Invalid email' };
			}

			const { data: profile } = await this.supabase
				.from('profiles')
				.select('id, email_verified')
				.eq('email', emailTrimmed)
				.single();

			if (!profile) {
				return { success: false, error: 'User not found' };
			}

			if (profile.email_verified) {
				return { success: false, error: 'Email already verified' };
			}

			await auditLog({
				eventType: 'resend_verification_requested',
				metadata: { email: emailTrimmed },
			});

			await this.supabase
				.from('reset_tokens')
				.update({ used_at: new Date().toISOString() })
				.eq('user_id', profile.id)
				.eq('token_type', 'verify')
				.is('used_at', null);

			const verifyToken = this.generateToken();
			const tokenHash = this.hashToken(verifyToken);
			const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

			const { error: insertError } = await this.supabase.from('reset_tokens').insert({
				user_id: profile.id,
				token_hash: tokenHash,
				token_type: 'verify',
				expires_at: expiresAt.toISOString(),
			});

			if (insertError) {
				console.error('Failed to insert new verification token:', insertError);
				return { success: false, error: 'Failed to generate verification token' };
			}

			await emailService.sendVerificationEmail(emailTrimmed, verifyToken);

			return { success: true };
		} catch (error) {
			console.error('Resend verification error:', error);
			return { success: false, error: 'Internal server error' };
		}
	}

	/**
	 * Authenticates a user with email and password
	 * 
	 * @param params - Login parameters
	 * @returns Promise<LoginResult> - Session token on success
	 */
	async login(params: LoginParams): Promise<LoginResult> {
		const { email, password, ipAddress, userAgent } = params;

		try {
			const emailTrimmed = (email || '').trim().toLowerCase();

			const emailValidation = validateEmail(emailTrimmed);
			if (!emailValidation.valid) {
				return { success: false, error: emailValidation.error ?? 'Invalid email' };
			}

			const { data: authData, error: authError } = await this.supabase.auth.signInWithPassword({
				email: emailTrimmed,
				password,
			});

			if (authError || !authData.user) {
				await auditLog({
					eventType: 'login_failed',
					metadata: { email: emailTrimmed, reason: authError?.message },
					ipAddress,
					userAgent,
				});
				return { success: false, error: 'Invalid email or password' };
			}

			const userId = authData.user.id;

			const { data: profile } = await this.supabase
				.from('profiles')
				.select('email_verified')
				.eq('id', userId)
				.single();

			if (!profile?.email_verified) {
				await auditLog({
					eventType: 'login_blocked_unverified',
					userId,
					ipAddress,
					userAgent,
				});
				return {
					success: false,
					error: 'Please verify your email before signing in',
					needsVerification: true,
				};
			}

			const sessionToken = await sessionService.createSession({
				userId,
				ipAddress,
				userAgent,
			});

			await auditLog({
				eventType: 'login_success',
				userId,
				ipAddress,
				userAgent,
			});

			return {
				success: true,
				sessionToken,
				userId,
			};
		} catch (error) {
			console.error('Login error:', error);
			return { success: false, error: 'Internal server error' };
		}
	}

	/**
	 * Requests a password reset email
	 * 
	 * @param params - Password reset parameters
	 * @returns Promise<AuthOperationResult>
	 */
	async requestPasswordReset(params: ResetPasswordParams): Promise<AuthOperationResult> {
		const { email, ipAddress, userAgent } = params;

		try {
			const emailTrimmed = (email || '').trim().toLowerCase();

			const { data: profile } = await this.supabase
				.from('profiles')
				.select('id')
				.eq('email', emailTrimmed)
				.single();

			if (!profile) {
				return { success: true };
			}

			await this.supabase
				.from('reset_tokens')
				.update({ used_at: new Date().toISOString() })
				.eq('user_id', profile.id)
				.eq('token_type', 'reset')
				.is('used_at', null);

			const resetToken = this.generateToken();
			const tokenHash = this.hashToken(resetToken);
			const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

			await this.supabase.from('reset_tokens').insert({
				user_id: profile.id,
				token_hash: tokenHash,
				token_type: 'reset',
				expires_at: expiresAt.toISOString(),
				ip_address: ipAddress,
				user_agent: userAgent,
			});

			await emailService.sendPasswordResetEmail(emailTrimmed, resetToken);

			await auditLog({
				eventType: 'password_reset_requested',
				userId: profile.id,
				ipAddress,
				userAgent,
			});

			return { success: true };
		} catch (error) {
			console.error('Request password reset error:', error);
			return { success: false, error: 'Internal server error' };
		}
	}

	/**
	 * Completes password reset with new password
	 * 
	 * @param params - Password reset completion parameters
	 * @returns Promise<AuthOperationResult>
	 */
	async resetPassword(params: ResetPasswordCompleteParams): Promise<AuthOperationResult> {
		const { token, newPassword, ipAddress, userAgent } = params;

		const passwordValidation = validatePassword(newPassword);
		if (!passwordValidation.valid) {
			return { success: false, error: passwordValidation.error ?? 'Invalid password' };
		}

		try {
			const tokenHash = this.hashToken(token);

			const { data: tokenData, error: tokenError } = await this.supabase
				.from('reset_tokens')
				.select('*')
				.eq('token_hash', tokenHash)
				.eq('token_type', 'reset')
				.is('used_at', null)
				.gte('expires_at', new Date().toISOString())
				.single();

			if (tokenError || !tokenData) {
				return { success: false, error: 'Invalid or expired reset token' };
			}

			const { error: updateError } = await this.supabase.auth.admin.updateUserById(
				tokenData.user_id,
				{
					password: newPassword,
				}
			);

			if (updateError) {
				return { success: false, error: 'Failed to update password' };
			}

			await this.supabase
				.from('reset_tokens')
				.update({ used_at: new Date().toISOString() })
				.eq('id', tokenData.id);

			await sessionService.revokeAllUserSessions(tokenData.user_id);

			await auditLog({
				eventType: 'password_reset_completed',
				userId: tokenData.user_id,
				ipAddress,
				userAgent,
			});

			return { success: true };
		} catch (error) {
			console.error('Reset password error:', error);
			return { success: false, error: 'Internal server error' };
		}
	}

	/**
	 * Handles Google OAuth callback
	 * 
	 * @param params - OAuth callback parameters
	 * @returns Promise<LoginResult>
	 */
	async handleGoogleCallback(params: {
		code: string;
		ipAddress?: string;
		userAgent?: string;
	}): Promise<LoginResult> {
		const { code, ipAddress, userAgent } = params;

		try {
			const { data: authData, error: authError } =
				await this.supabase.auth.exchangeCodeForSession(code);

			if (authError || !authData.user) {
				return { success: false, error: 'OAuth authentication failed' };
			}

			const userId = authData.user.id;
			const email = authData.user.email;

			if (!email) {
				return { success: false, error: 'No email provided by OAuth provider' };
			}

			const { data: existingProfile } = await this.supabase
				.from('profiles')
				.select('*')
				.eq('id', userId)
				.single();

			if (!existingProfile) {
				const { error: profileError } = await this.supabase.from('profiles').insert({
					id: userId,
					email: email.toLowerCase(),
					email_verified: true,
					email_verified_at: new Date().toISOString(),
					registration_step: 0,
					registration_completed: false,
					payment_status: 'unpaid',
				});

				if (profileError) {
					console.error('Failed to create OAuth profile:', profileError);
					return { success: false, error: 'Failed to create profile' };
				}

				await auditLog({
					eventType: 'oauth_signup',
					userId,
					metadata: { provider: 'google', email },
					ipAddress,
					userAgent,
				});
			} else {
				await auditLog({
					eventType: 'oauth_login',
					userId,
					metadata: { provider: 'google', email },
					ipAddress,
					userAgent,
				});
			}

			const sessionToken = await sessionService.createSession({
				userId,
				ipAddress,
				userAgent,
			});

			return {
				success: true,
				sessionToken,
				userId,
			};
		} catch (error) {
			console.error('Google OAuth error:', error);
			return { success: false, error: 'Internal server error' };
		}
	}
}

export const authService = new AuthService();