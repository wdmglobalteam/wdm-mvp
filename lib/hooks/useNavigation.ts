/**
 * --- filename: lib/hooks/useNavigation.ts ---
 * Phase: 3
 * Status: New
 * Purpose: Navigation hook with loading states and prefetching
 */

'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState, useTransition } from 'react';

export function useNavigation() {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();
	const [isNavigating, setIsNavigating] = useState(false);

	const navigate = useCallback(
		(href: string) => {
			setIsNavigating(true);
			window.dispatchEvent(new Event('navigationStart'));

			startTransition(() => {
				router.push(href);
				// Delay to allow page to load
				setTimeout(() => {
					setIsNavigating(false);
					window.dispatchEvent(new Event('navigationComplete'));
				}, 500);
			});
		},
		[router]
	);

	const prefetch = useCallback(
		(href: string) => {
			router.prefetch(href);
		},
		[router]
	);

	return {
		navigate,
		prefetch,
		isNavigating: isPending || isNavigating,
	};
}