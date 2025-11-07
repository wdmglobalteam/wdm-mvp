/**
 * --- filename: lib/utils/typeGuards.ts ---
 * Phase: 9
 * Status: New
 * Purpose: Runtime type guards for safe type narrowing
 */

/**
 * Checks if value is a non-null object
 */
export function isObject(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Checks if value is a non-empty string
 */
export function isNonEmptyString(value: unknown): value is string {
	return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Checks if value is a valid number (not NaN)
 */
export function isValidNumber(value: unknown): value is number {
	return typeof value === 'number' && !isNaN(value) && isFinite(value);
}

/**
 * Checks if value is a valid array
 */
export function isArray<T>(value: unknown): value is T[] {
	return Array.isArray(value);
}

/**
 * Checks if value is a non-empty array
 */
export function isNonEmptyArray<T>(value: unknown): value is [T, ...T[]] {
	return Array.isArray(value) && value.length > 0;
}

/**
 * Checks if value is a valid UUID
 */
export function isUUID(value: unknown): value is string {
	if (typeof value !== 'string') return false;
	const uuidRegex =
		/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
	return uuidRegex.test(value);
}

/**
 * Checks if value is a valid email
 */
export function isEmail(value: unknown): value is string {
	if (typeof value !== 'string') return false;
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return emailRegex.test(value);
}

/**
 * Checks if value is a valid URL
 */
export function isURL(value: unknown): value is string {
	if (typeof value !== 'string') return false;
	try {
		new URL(value);
		return true;
	} catch {
		return false;
	}
}

/**
 * Checks if value is a valid ISO date string
 */
export function isISODateString(value: unknown): value is string {
	if (typeof value !== 'string') return false;
	const date = new Date(value);
	return date instanceof Date && !isNaN(date.getTime());
}

/**
 * Type guard for checking if object has specific key
 */
export function hasKey<K extends string>(
	obj: unknown,
	key: K
): obj is Record<K, unknown> {
	return isObject(obj) && key in obj;
}

/**
 * Type guard for checking if object has multiple keys
 */
export function hasKeys<K extends string>(
	obj: unknown,
	keys: K[]
): obj is Record<K, unknown> {
	if (!isObject(obj)) return false;
	return keys.every((key) => key in obj);
}

/**
 * Checks if error is an Error instance
 */
export function isError(value: unknown): value is Error {
	return value instanceof Error;
}

/**
 * Checks if value is a function
 */
export function isFunction(value: unknown): value is (...args: unknown[]) => unknown {
	return typeof value === 'function';
}

/**
 * Checks if value is null or undefined
 */
export function isNullish(value: unknown): value is null | undefined {
	return value === null || value === undefined;
}

/**
 * Checks if value is defined (not null or undefined)
 */
export function isDefined<T>(value: T | null | undefined): value is T {
	return value !== null && value !== undefined;
}

/**
 * Filters out null/undefined values from array
 */
export function filterDefined<T>(array: (T | null | undefined)[]): T[] {
	return array.filter(isDefined);
}

/**
 * Type guard for API success response
 */
export function isSuccessResponse<T>(
	response: { success: boolean; data?: T; error?: string }
): response is { success: true; data: T } {
	return response.success === true && 'data' in response;
}

/**
 * Type guard for API error response
 */
export function isErrorResponse(
	response: { success: boolean; data?: unknown; error?: string }
): response is { success: false; error: string } {
	return response.success === false && 'error' in response;
}