/**
 * --- filename: lib/hooks/useSwipe.ts ---
 * Phase: 6
 * Status: New
 * Purpose: Swipe gesture detection for mobile navigation
 */

'use client';

import { useEffect, useRef } from 'react';

interface SwipeCallbacks {
	onSwipeLeft?: () => void;
	onSwipeRight?: () => void;
	onSwipeUp?: () => void;
	onSwipeDown?: () => void;
}

interface SwipeOptions {
	threshold?: number; // Minimum distance for swipe
	preventDefaultTouchmoveEvent?: boolean;
}

export function useSwipe(
	ref: React.RefObject<HTMLElement>,
	callbacks: SwipeCallbacks,
	options: SwipeOptions = {}
) {
	const { threshold = 50, preventDefaultTouchmoveEvent = false } = options;
	const touchStart = useRef<{ x: number; y: number } | null>(null);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;

		const handleTouchStart = (e: TouchEvent) => {
			const touch = e.touches[0];
			touchStart.current = {
				x: touch.clientX,
				y: touch.clientY,
			};
		};

		const handleTouchMove = (e: TouchEvent) => {
			if (preventDefaultTouchmoveEvent) {
				e.preventDefault();
			}
		};

		const handleTouchEnd = (e: TouchEvent) => {
			if (!touchStart.current) return;

			const touch = e.changedTouches[0];
			const deltaX = touch.clientX - touchStart.current.x;
			const deltaY = touch.clientY - touchStart.current.y;

			const absDeltaX = Math.abs(deltaX);
			const absDeltaY = Math.abs(deltaY);

			// Determine if horizontal or vertical swipe
			if (absDeltaX > absDeltaY && absDeltaX > threshold) {
				// Horizontal swipe
				if (deltaX > 0) {
					callbacks.onSwipeRight?.();
				} else {
					callbacks.onSwipeLeft?.();
				}
			} else if (absDeltaY > absDeltaX && absDeltaY > threshold) {
				// Vertical swipe
				if (deltaY > 0) {
					callbacks.onSwipeDown?.();
				} else {
					callbacks.onSwipeUp?.();
				}
			}

			touchStart.current = null;
		};

		element.addEventListener('touchstart', handleTouchStart, { passive: true });
		element.addEventListener('touchmove', handleTouchMove, { passive: !preventDefaultTouchmoveEvent });
		element.addEventListener('touchend', handleTouchEnd, { passive: true });

		return () => {
			element.removeEventListener('touchstart', handleTouchStart);
			element.removeEventListener('touchmove', handleTouchMove);
			element.removeEventListener('touchend', handleTouchEnd);
		};
	}, [ref, callbacks, threshold, preventDefaultTouchmoveEvent]);
}