/**
 * --- filename: app/auth/page.tsx ---
 */

'use client';

import React, { useState, useEffect, useMemo } from 'react';
import AuthBackground from '@/components/AuthBackground';
import CursorEffect from '@/components/CursorEffect';
import PasswordStrengthMeter from '@/components/PasswordStrengthMeter';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/hooks/useAuth';
import { LoadingButton } from '@/components/ui/LoadingButton';

type AuthMode = 'signIn' | 'signUp';

export default function AuthPage() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const { login, signup, resendVerification } = useAuth();

	// Smart mode detection
	const [mode, setMode] = useState<AuthMode>(() => {
		const modeParam = searchParams.get('mode');
		if (modeParam === 'signin' || modeParam === 'signup') {
			return modeParam === 'signin' ? 'signIn' : 'signUp';
		}

		if (typeof window !== 'undefined') {
			const hasAccount = localStorage.getItem('wdm_has_account');
			if (hasAccount === 'true') return 'signIn';
		}

		return 'signUp';
	});

	const [email, setEmail] = useState('');
	const [emailTouched, setEmailTouched] = useState(false);
	const [password, setPassword] = useState('');
	const [loading, setLoading] = useState(false);
	const [message, setMessage] = useState<string | null>(null);
	const [showPassword, setShowPassword] = useState(false);

	// Handle URL feedback messages
	useEffect(() => {
		const verified = searchParams.get('verified');
		const error = searchParams.get('error');

		if (verified) {
			setMessage('✅ Email verified! You can now sign in.');
			setMode('signIn');
		}

		if (error) {
			const errorMessages: Record<string, string> = {
				session_invalid: '⚠️ Your session expired. Please sign in again.',
				unauthorized_admin_access: '⚠️ You need admin access for that page.',
				no_code: '❌ OAuth sign-in failed. Please try again.',
				oauth_failed: '❌ Google sign-in encountered an error.',
			};

			setMessage(errorMessages[error] || '❌ An error occurred. Please try again.');
		}
	}, [searchParams]);

	// Email validation
	const validateEmail = (value: string) => {
		if (!value) return false;
		const re =
			/^(?:[a-zA-Z0-9!#$%&'*+\-/=?^_`{|}~]+(?:\.[a-zA-Z0-9!#$%&'*+\-/=?^_`{|}~]+)*|"(?:\\[\s\S]|[^"\\])*")@(?:(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[A-Za-z]{2,63}|(?:\[(?:[0-9]{1,3}\.){3}[0-9]{1,3}\]))$/;
		return re.test(value.trim());
	};

	const isEmailValid = useMemo(() => validateEmail(email), [email]);

	// Password validation
	const isPasswordValid = useMemo(() => {
		const minLength = 6;
		if (!password || password.length < minLength) return false;
		const hasLower = /[a-z]/.test(password);
		const hasUpper = /[A-Z]/.test(password);
		const hasNumber = /[0-9]/.test(password);
		const hasSpecial = /[!@#$%^&*()_\-+=[\]{};':"\\|,.<>/?`~]/.test(password);
		const categoriesMet = [hasLower, hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
		return categoriesMet >= 3 && password.length >= minLength;
	}, [password]);

	const canCreateAccount = mode === 'signUp' ? isEmailValid && isPasswordValid : true;

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setMessage(null);

		if (mode === 'signUp' && !canCreateAccount) {
			setEmailTouched(true);
			setMessage('Please provide a valid email and a stronger password.');
			return;
		}

		setLoading(true);

		try {
			if (mode === 'signUp') {
				const result = await signup(email, password);

				if (!result.success) {
					if (
						result.error?.toLowerCase().includes('already registered') ||
						result.error?.toLowerCase().includes('already exists')
					) {
						setMessage('⚠️ Email already registered. Try signing in instead.');
						setMode('signIn');
					} else {
						setMessage(`❌ Sign-up failed: ${result.error}`);
					}
				} else {
					if (typeof window !== 'undefined') {
						localStorage.setItem('wdm_has_account', 'true');
					}
					setMessage(
						'✅ Account created! Please check your inbox/spam to verify your email before signing in.'
					);
				}
			} else {
				const result = await login(email, password);

				if (!result.success) {
					if (result.error?.toLowerCase().includes('verify your email')) {
						setMessage(
							'⚠️ Please verify your email before signing in. Check your inbox/spam for our verification email.'
						);
					} else if (result.error?.toLowerCase().includes('invalid')) {
						setMessage('❌ Invalid email or password.');
					} else {
						setMessage(`❌ ${result.error}`);
					}
				} else {
					if (typeof window !== 'undefined') {
						localStorage.setItem('wdm_has_account', 'true');
					}
					router.push('/dashboard');
				}
			}
		} catch (err) {
			console.error('Auth error:', err);
			setMessage('❌ Authentication error');
		} finally {
			setLoading(false);
		}
	};

	const handleGoogleSignIn = async () => {
		setLoading(true);
		try {
			window.location.href = '/api/auth/google';
		} catch (err) {
			console.error('Google sign-in error:', err);
			setMessage('❌ Google sign-in failed. Please try again.');
			setLoading(false);
		}
	};

	const handleEmailBlur = () => {
		setEmailTouched(true);
	};

	const handleResendVerification = async () => {
		if (!email) {
			setMessage('Please enter your email address');
			return;
		}

		setLoading(true);
		const result = await resendVerification(email);
		setLoading(false);

		if (result.success) {
			setMessage('✅ Verification email sent! Check your inbox.');
		} else {
			setMessage(`❌ ${result.error}`);
		}
	};

	// Smooth mode transition
	const handleModeSwitch = (newMode: AuthMode) => {
		setMode(newMode);
		setMessage(null);
		setEmailTouched(false);
	};

	return (
		<div className="min-h-screen relative">
			<AuthBackground />
			<CursorEffect highlight={true} />
			<div className="max-w-6xl mx-auto relative z-10 px-4 py-12">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
					{/* Left hero */}
					<motion.div
						initial={{ opacity: 0, x: -20 }}
						animate={{ opacity: 1, x: 0 }}
						className="space-y-6"
					>
						<h1 className="text-4xl md:text-6xl font-extrabold leading-tight text-white">
							WDM PathMastery
						</h1>
						<p className="text-lg text-gray-300 max-w-xl">
							Learn the in-demand skills with curated paths, bite-sized lessons, and a community
							that helps you stay accountable.
						</p>
						<div className="flex gap-3">
							<button
								onClick={() => handleModeSwitch('signUp')}
								className={`px-5 py-3 rounded-lg transition-all duration-200 ${
									mode === 'signUp'
										? 'bg-indigo-600 button-glow'
										: 'bg-gray-800 hover:bg-gray-700'
								}`}
							>
								Create account
							</button>
							<button
								onClick={() => handleModeSwitch('signIn')}
								className={`px-5 py-3 rounded-lg transition-all duration-200 ${
									mode === 'signIn'
										? 'bg-indigo-600 button-glow'
										: 'border border-gray-600 hover:border-gray-500'
								}`}
							>
								Sign in
							</button>
						</div>
						<div className="mt-6 text-sm text-gray-400">
							Trusted by learners across campuses.{' '}
							<span className="text-indigo-300">Lifetime access — ₦1,000.</span>
						</div>
					</motion.div>

					{/* Right card with smooth transition */}
					<motion.div
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						className="bg-[#06132a] p-6 rounded-2xl shadow-xl"
					>
						<AnimatePresence mode="wait">
							<motion.div
								key={mode}
								initial={{ opacity: 0, x: mode === 'signIn' ? -10 : 10 }}
								animate={{ opacity: 1, x: 0 }}
								exit={{ opacity: 0, x: mode === 'signIn' ? 10 : -10 }}
								transition={{ duration: 0.2 }}
							>
								<div className="flex items-center justify-between mb-4">
									<div className="text-lg font-semibold">
										{mode === 'signIn' ? 'Welcome back' : 'Create your account'}
									</div>
									<div className="text-sm text-gray-400">
										{mode === 'signIn' ? 'Sign in to continue' : 'Join PathMastery'}
									</div>
								</div>

								<form onSubmit={handleSubmit}>
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
										{/* EMAIL */}
										<div className="col-span-1 md:col-span-2 relative">
											<label className="text-xs text-gray-300">Email</label>
											<div className="mt-1 relative">
												<input
													value={email}
													onChange={(e) => setEmail(e.target.value)}
													onBlur={handleEmailBlur}
													type="email"
													required
													className={`cursor-text w-full p-3 rounded bg-transparent border ${
														emailTouched && !isEmailValid ? 'border-rose-500' : 'border-gray-700'
													} pr-12`}
												/>
												{/* Animated indicator */}
												<div className="absolute right-3 top-1/2 -translate-y-1/2">
													<motion.div
														initial={false}
														animate={
															isEmailValid
																? { scale: [0.8, 1.06, 1], opacity: 1 }
																: emailTouched
																? { x: [0, -4, 0], opacity: 1 }
																: { opacity: 0.7 }
														}
														transition={
															isEmailValid
																? { duration: 0.45, ease: 'easeOut' }
																: { duration: 0.25 }
														}
														className="flex items-center justify-center w-8 h-8 rounded-full"
													>
														{isEmailValid ? (
															<svg
																className="w-5 h-5 text-green-400"
																viewBox="0 0 24 24"
																fill="none"
																stroke="currentColor"
																strokeWidth="2"
																strokeLinecap="round"
																strokeLinejoin="round"
															>
																<path d="M20 6L9 17l-5-5" />
															</svg>
														) : emailTouched ? (
															<svg
																className="w-5 h-5 text-rose-400"
																viewBox="0 0 24 24"
																fill="none"
																stroke="currentColor"
																strokeWidth="2"
																strokeLinecap="round"
																strokeLinejoin="round"
															>
																<circle cx="12" cy="12" r="10" />
																<path d="M15 9L9 15M9 9l6 6" />
															</svg>
														) : null}
													</motion.div>
												</div>
											</div>
											<div className="mt-2 text-xs">
												{emailTouched && !isEmailValid ? (
													<motion.p
														initial={{ opacity: 0, y: -4 }}
														animate={{ opacity: 1, y: 0 }}
														className="text-rose-400"
													>
														Please enter a valid email (e.g. yourname@example.com).
													</motion.p>
												) : (
													<p className="text-gray-500"></p>
												)}
											</div>
										</div>

										{/* PASSWORD */}
										<div className="col-span-1">
											<label className="text-xs text-gray-300">Password</label>
											<input
												value={password}
												onChange={(e) => setPassword(e.target.value)}
												type={showPassword ? 'text' : 'password'}
												required
												className={`cursor-text w-full p-3 rounded bg-transparent border ${
													password && !isPasswordValid ? 'border-rose-500' : 'border-gray-700'
												}`}
											/>
											<div className="mt-2 text-xs flex items-center justify-between">
												<div className="text-gray-400">
													{isPasswordValid ? (
														<span className="text-green-400">Password meets requirements</span>
													) : password ? (
														<span className="text-rose-400">
															Use at least 6 chars + mix of upper, lower, numbers/symbols
														</span>
													) : (
														<span className="text-gray-500">Create a strong password</span>
													)}
												</div>
												<button
													type="button"
													onClick={() => setShowPassword((s) => !s)}
													className="text-sm text-gray-400 underline"
												>
													{showPassword ? 'Hide' : 'Show'}
												</button>
											</div>
										</div>

										{/* Password meter */}
										<div className="col-span-1 hidden md:block">
											<PasswordStrengthMeter password={password} minLength={6} />
										</div>
										<div className="col-span-1 md:hidden">
											<PasswordStrengthMeter password={password} minLength={6} />
										</div>
									</div>

									<div className="mt-4 flex items-center justify-between flex-wrap gap-3">
										<div className="flex items-center gap-3">
											<LoadingButton
												type="submit"
												loading={loading}
												loadingText={mode === 'signIn' ? 'Signing in...' : 'Creating...'}
												disabled={mode === 'signUp' && !canCreateAccount}
												size="md"
												variant="primary"
											>
												{mode === 'signIn' ? 'Sign in' : 'Create account'}
											</LoadingButton>

											<LoadingButton
												type="button"
												onClick={handleGoogleSignIn}
												loading={loading}
												loadingText="Redirecting..."
												size="md"
												variant="outline"
											>
												Sign in with Google
											</LoadingButton>
										</div>
										<div className="text-sm text-gray-400">
											<button
												type="button"
												className="underline hover:text-gray-300"
												onClick={() => router.push('/forgot-password')}
											>
												Forgot password?
											</button>
										</div>
									</div>
								</form>

								{message && (
									<div className="mt-3 text-sm text-rose-400 whitespace-pre-line">
										{message}
										{message.includes('verify your email') && (
											<button
												onClick={handleResendVerification}
												className="ml-2 underline"
												disabled={loading}
											>
												Resend email
											</button>
										)}
									</div>
								)}

								<div className="mt-6 text-xs text-gray-400">
									By continuing you agree to our Terms. WDM uses secure authentication and never
									shares your info.
								</div>

								<div className="mt-4 flex items-center justify-between">
									<div className="text-sm text-gray-500">Need help?</div>
									<div>
										<button
											onClick={() => handleModeSwitch(mode === 'signIn' ? 'signUp' : 'signIn')}
											className="text-sm underline hover:text-gray-300"
										>
											{mode === 'signIn' ? 'Create an account' : 'Have an account? Sign in'}
										</button>
									</div>
								</div>
							</motion.div>
						</AnimatePresence>
					</motion.div>
				</div>
			</div>
		</div>
	);
}