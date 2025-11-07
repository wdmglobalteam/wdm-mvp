/**
 * --- filename: lib/hooks/useCheckpointTimer.ts ---
 * Phase: 8
 * Status: New
 * Purpose: Timer state management for checkpoints with color zones
 */

import { useState, useEffect, useCallback, useRef } from 'react';

export type TimerStatus = 'safe' | 'warning' | 'critical';

interface UseCheckpointTimerProps {
	initialTime: number;
	onTimeout: () => void;
	isPaused?: boolean;
}

interface UseCheckpointTimerReturn {
	timeLeft: number;
	status: TimerStatus;
	progress: number;
	isExpired: boolean;
	reset: () => void;
	pause: () => void;
	resume: () => void;
}

/**
 * Custom hook for checkpoint timer with three color zones:
 * - Safe (green): > 30s remaining
 * - Warning (yellow): 10s - 30s remaining
 * - Critical (red): < 10s remaining
 */
export function useCheckpointTimer({
	initialTime,
	onTimeout,
	isPaused = false,
}: UseCheckpointTimerProps): UseCheckpointTimerReturn {
	const [timeLeft, setTimeLeft] = useState(initialTime);
	const [isRunning, setIsRunning] = useState(true);
	const hasCalledTimeout = useRef(false);

	const getStatus = useCallback((time: number): TimerStatus => {
		if (time > 30) return 'safe';
		if (time > 10) return 'warning';
		return 'critical';
	}, []);

	const progress = (timeLeft / initialTime) * 100;
	const status = getStatus(timeLeft);
	const isExpired = timeLeft <= 0;

	useEffect(() => {
		if (!isRunning || isPaused || timeLeft <= 0) return;

		const interval = setInterval(() => {
			setTimeLeft((prev) => {
				const newTime = prev - 1;

				// Call timeout callback once when timer expires
				if (newTime <= 0 && !hasCalledTimeout.current) {
					hasCalledTimeout.current = true;
					setIsRunning(false);
					onTimeout();
					return 0;
				}

				return Math.max(0, newTime);
			});
		}, 1000);

		return () => clearInterval(interval);
	}, [isRunning, isPaused, timeLeft, onTimeout]);

	const reset = useCallback(() => {
		setTimeLeft(initialTime);
		setIsRunning(true);
		hasCalledTimeout.current = false;
	}, [initialTime]);

	const pause = useCallback(() => {
		setIsRunning(false);
	}, []);

	const resume = useCallback(() => {
		setIsRunning(true);
	}, []);

	return {
		timeLeft,
		status,
		progress,
		isExpired,
		reset,
		pause,
		resume,
	};
}