/**
 * --- filename: types/api.ts ---
 * Phase: 9
 * Status: New
 * Purpose: Comprehensive API request/response types
 */

/**
 * Generic API response wrapper with discriminated union for type safety
 */
export type ApiResponse<T> =
	| { success: true; data: T }
	| { success: false; error: string; code?: string };

/**
 * Lesson check request body
 */
export interface LessonCheckRequest {
	lessonId: string;
	arrangement: Array<{
		placeholderId: string;
		draggableId: string;
		payload?: Record<string, unknown>;
	}>;
}

/**
 * Lesson check response
 */
export interface LessonCheckResponse {
	passed: boolean;
	mastery_percent: number;
	attempts: number;
	nextTarget?: {
		type: 'lesson' | 'module' | 'realm' | 'pillar';
		id: string;
		moduleId?: string;
	};
	feedback?: string;
}

/**
 * Checkpoint completion request
 */
export interface CheckpointCompleteRequest {
	checkpointId: string;
	answers: Array<{
		questionId: string;
		selectedOption: string;
		timestamp: string;
	}>;
}

/**
 * Checkpoint completion response
 */
export interface CheckpointCompleteResponse {
	passed: boolean;
	mastery_percent: number;
	results: Array<{
		questionId: string;
		correct: boolean;
		correctAnswer: string;
		userAnswer: string | null;
		questionStem: string;
		options: Array<{ id: string; text: string }>;
	}>;
}

/**
 * Admin lesson creation request
 */
export interface AdminLessonCreateRequest {
	module_id: string;
	title: string;
	description?: string;
	order_index?: number;
	interactivity_json?: Record<string, unknown>;
	grading_json?: Record<string, unknown>;
	published?: boolean;
}

/**
 * Admin lesson update request
 */
export interface AdminLessonUpdateRequest {
	title?: string;
	description?: string;
	order_index?: number;
	interactivity_json?: Record<string, unknown>;
	grading_json?: Record<string, unknown>;
	published?: boolean;
}

/**
 * Admin lesson list response
 */
export interface AdminLessonListResponse {
	lessons: Array<{
		id: string;
		title: string;
		description: string | null;
		order_index: number;
		published: boolean;
		module: {
			id: string;
			name: string;
		} | null;
	}>;
}

/**
 * Payment verification request
 */
export interface PaymentVerifyRequest {
	reference: string;
}

/**
 * Payment verification response
 */
export interface PaymentVerifyResponse {
	success: boolean;
	amount: number;
	currency: string;
	status: 'success' | 'failed' | 'pending';
	message?: string;
}

/**
 * Onboarding step request
 */
export interface OnboardingStepRequest {
	step: number;
	data: Record<string, unknown>;
}

/**
 * Onboarding step response
 */
export interface OnboardingStepResponse {
	success: boolean;
	nextStep: number | null;
	completed: boolean;
	error?: string;
}

/**
 * Error response structure
 */
export interface ErrorResponse {
	error: string;
	code?: string;
	details?: Record<string, unknown>;
	timestamp?: string;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
	page: number;
	limit: number;
	sortBy?: string;
	sortOrder?: 'asc' | 'desc';
}

/**
 * Paginated response wrapper
 */
export interface PaginatedResponse<T> {
	data: T[];
	pagination: {
		page: number;
		limit: number;
		total: number;
		totalPages: number;
		hasNext: boolean;
		hasPrev: boolean;
	};
}