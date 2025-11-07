/**
 * --- filename: lib/hooks/useTouchFeedback.ts ---
 * Phase: 6
 * Status: New
 * Purpose: Provide haptic-like feedback for touch interactions
 */

'use client';

import { useCallback } from 'react';

export function useTouchFeedback() {
	const triggerFeedback = useCallback((type: 'light' | 'medium' | 'heavy' = 'medium') => {
		// Check if Vibration API is supported
		if ('vibrate' in navigator) {
			const duration = type === 'light' ? 10 : type === 'medium' ? 20 : 30;
			navigator.vibrate(duration);
		}
	}, []);

	const triggerSuccess = useCallback(() => {
		if ('vibrate' in navigator) {
			navigator.vibrate([20, 50, 20]);
		}
	}, []);

	const triggerError = useCallback(() => {
		if ('vibrate' in navigator) {
			navigator.vibrate([50, 100, 50]);
		}
	}, []);

	return {
		triggerFeedback,
		triggerSuccess,
		triggerError,
	};
}