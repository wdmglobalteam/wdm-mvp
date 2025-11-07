/**
 * --- filename: lib/hooks/useMediaQuery.ts ---
 * Phase: 6
 * Status: New
 * Purpose: Responsive breakpoint detection hook
 */

'use client';

import { useState, useEffect } from 'react';

export function useMediaQuery(query: string): boolean {
	const [matches, setMatches] = useState(false);

	useEffect(() => {
		const media = window.matchMedia(query);
		
		// Set initial value
		setMatches(media.matches);

		// Create listener
		const listener = (e: MediaQueryListEvent) => {
			setMatches(e.matches);
		};

		// Add listener
		if (media.addEventListener) {
			media.addEventListener('change', listener);
		} else {
			// Fallback for older browsers
			media.addListener(listener);
		}

		// Cleanup
		return () => {
			if (media.removeEventListener) {
				media.removeEventListener('change', listener);
			} else {
				media.removeListener(listener);
			}
		};
	}, [query]);

	return matches;
}

// Predefined breakpoint hooks
export function useIsMobile() {
	return useMediaQuery('(max-width: 767px)');
}

export function useIsTablet() {
	return useMediaQuery('(min-width: 768px) and (max-width: 1023px)');
}

export function useIsDesktop() {
	return useMediaQuery('(min-width: 1024px)');
}

export function useIsSmallMobile() {
	return useMediaQuery('(max-width: 374px)');
}

export function useIsMediumMobile() {
	return useMediaQuery('(min-width: 375px) and (max-width: 639px)');
}