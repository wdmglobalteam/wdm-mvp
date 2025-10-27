/**
 * --- filename: lib/validators/lessonValidator.ts ---
 * Phase: 1
 * Status: New
 * Purpose: Validate lesson interactivity_json and grading_json schemas
 */

import { InteractivityJsonSchema } from '@/types/lesson';
import { GradingJsonSchema } from '@/types/grading';
import type { ZodError } from 'zod';

export interface LessonValidationResult {
	valid: boolean;
	errors: {
		interactivity?: ZodError;
		grading?: ZodError;
	};
	warnings: string[];
}

/**
 * Validates lesson data structure against Zod schemas
 * @param interactivityJson - The lesson's interactive content JSON
 * @param gradingJson - The lesson's grading configuration JSON
 * @returns Validation result with detailed errors
 */
export function validateLessonData(
	interactivityJson: unknown,
	gradingJson: unknown
): LessonValidationResult {
	const result: LessonValidationResult = {
		valid: true,
		errors: {},
		warnings: []
	};

	// Validate interactivity JSON
	if (!interactivityJson) {
		result.valid = false;
		result.warnings.push('interactivity_json is null or undefined');
	} else {
		const interactivityCheck = InteractivityJsonSchema.safeParse(interactivityJson);
		if (!interactivityCheck.success) {
			result.valid = false;
			result.errors.interactivity = interactivityCheck.error;
		}
	}

	// Validate grading JSON
	if (!gradingJson) {
		result.valid = false;
		result.warnings.push('grading_json is null or undefined');
	} else {
		const gradingCheck = GradingJsonSchema.safeParse(gradingJson);
		if (!gradingCheck.success) {
			result.valid = false;
			result.errors.grading = gradingCheck.error;
		}
	}

	return result;
}

/**
 * Type guard to check if lesson has valid interactivity data
 */
export function hasValidInteractivity(
	interactivityJson: unknown
): interactivityJson is ReturnType<typeof InteractivityJsonSchema.parse> {
	const result = InteractivityJsonSchema.safeParse(interactivityJson);
	return result.success;
}

/**
 * Type guard to check if lesson has valid grading data
 */
export function hasValidGrading(
	gradingJson: unknown
): gradingJson is ReturnType<typeof GradingJsonSchema.parse> {
	const result = GradingJsonSchema.safeParse(gradingJson);
	return result.success;
}

/**
 * Logs detailed validation errors for debugging
 */
export function logValidationErrors(
	lessonId: string,
	validation: LessonValidationResult
): void {
	if (validation.valid) return;

	console.error(`[LessonValidator] Lesson ${lessonId} validation failed:`, {
		lessonId,
		warnings: validation.warnings,
		interactivityErrors: validation.errors.interactivity?.issues,
		gradingErrors: validation.errors.grading?.issues
	});
}