/**
 * --- filename: app/module/[moduleId]/lesson/[lessonId]/page.tsx ---
 * Phase: 1
 * Status: Modified
 * Changes: Added lesson data validation and graceful error handling
 */

import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { sessionService } from '@/lib/server/sessionService';
import { createServerClient } from '@/lib/supabase/server';
import { InteractivityJsonSchema, type InteractivityJson } from '@/types/lesson';
import { getNextLessonInModule } from '@/lib/data/enrollment';
import { validateLessonData, logValidationErrors } from '@/lib/validators/lessonValidator';
import LessonRendererClient from '@/components/lessons/LessonRenderer';

interface LessonPageProps {
	params: { moduleId: string; lessonId: string };
}

/**
 * Server component page
 * Fetches lesson, user progress, and enforces sequential unlocking
 */
export default async function LessonPage({ params }: LessonPageProps) {
	const { moduleId, lessonId } = params;

	const currentUser = await sessionService.getCurrentUser();
	if (!currentUser) redirect('/auth');

	// ✅ Enforce sequential unlocking
	const allowedLessonId = await getNextLessonInModule(currentUser.userId, moduleId);
	if (allowedLessonId && allowedLessonId !== lessonId) {
		console.log('[LessonPage] Redirecting to allowed lesson:', {
			requestedLessonId: lessonId,
			allowedLessonId,
			userId: currentUser.userId
		});
		redirect(`/module/${moduleId}/lesson/${allowedLessonId}`);
	}

	const supabase = createServerClient();
	const { data: lessonData, error: lessonError } = await supabase
		.from('lessons')
		.select(
			`
      id,
      title,
      description,
      order_index,
      interactivity_json,
      grading_json,
      module:modules (id, name)
    `
		)
		.eq('id', lessonId)
		.eq('module_id', moduleId)
		.eq('published', true)
		.single();

	if (lessonError || !lessonData) {
		console.error('[LessonPage] Lesson not found:', { lessonId, moduleId, error: lessonError });
		notFound();
	}

	const lesson = lessonData as {
		id: string;
		title: string;
		description: string | null;
		order_index: number;
		interactivity_json: unknown;
		grading_json: unknown;
		module?: { id: string; name: string } | null;
	};

	// ✅ Validate lesson data before rendering
	const validation = validateLessonData(lesson.interactivity_json, lesson.grading_json);

	if (!validation.valid) {
		logValidationErrors(lesson.id, validation);

		return (
			<div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
				<div className="max-w-2xl w-full">
					<div className="bg-gradient-to-br from-red-950/50 to-red-900/30 border-2 border-red-500/50 rounded-2xl p-8 backdrop-blur-sm">
						<div className="flex items-center gap-3 mb-4">
							<div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
								<span className="text-2xl">⚠️</span>
							</div>
							<h1 className="text-3xl font-bold text-red-400">Lesson Configuration Error</h1>
						</div>

						<p className="text-gray-300 text-lg mb-6">
							This lesson hasn&apos;t been properly configured yet. Our team has been notified and will fix
							it soon.
						</p>

						<div className="bg-gray-950/50 rounded-lg p-4 mb-6">
							<p className="text-sm text-gray-400 mb-2">Technical Details:</p>
							<ul className="text-sm text-gray-500 space-y-1 list-disc list-inside">
								{validation.warnings.map((warning, i) => (
									<li key={i}>{warning}</li>
								))}
								{validation.errors.interactivity && (
									<li>Interactivity JSON validation failed</li>
								)}
								{validation.errors.grading && <li>Grading JSON validation failed</li>}
							</ul>
						</div>

						<div className="flex gap-4">
							<Link
								href="/dashboard"
								className="flex-1 bg-green-600 hover:bg-green-700 px-6 py-3 rounded-lg font-semibold text-center transition-colors"
							>
								← Return to Dashboard
							</Link>
							<Link
								href={`/module/${moduleId}`}
								className="flex-1 bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-lg font-semibold text-center transition-colors"
							>
								View Module
							</Link>
						</div>
					</div>
				</div>
			</div>
		);
	}

	// Parse validated interactivity JSON
	let interactivityJson: InteractivityJson | null = null;
	if (lesson.interactivity_json) {
		const parsed = InteractivityJsonSchema.safeParse(lesson.interactivity_json);
		if (parsed.success) {
			interactivityJson = parsed.data;
		}
	}

	// This should never happen due to validation above, but TypeScript needs it
	if (!interactivityJson) {
		notFound();
	}

	// Load user progress
	const { data: progressData } = await supabase
		.from('user_progress')
		.select('mastery_percent, status, attempts, last_attempt_at, metadata')
		.eq('user_id', currentUser.userId)
		.eq('target_type', 'lesson')
		.eq('target_id', lessonId)
		.maybeSingle();

	const progress = progressData
		? {
				mastery_percent: progressData.mastery_percent ?? 0,
				status: progressData.status,
				attempts: progressData.attempts ?? 0,
				last_attempt_at: progressData.last_attempt_at,
				metadata: progressData.metadata as Record<string, unknown> | null
			}
		: null;

	// Render client interactive component
	return (
		<div className="min-h-screen bg-gray-950 text-white">
			<header className="border-b border-gray-800 bg-gray-900">
				<div className="container mx-auto px-6 py-4">
					<nav className="flex items-center gap-2 text-sm text-gray-400 mb-2">
						<Link href="/dashboard" className="hover:text-green-400 transition-colors">
							Dashboard
						</Link>
						<span>/</span>
						<span className="text-white">{lesson.module?.name ?? 'Module'}</span>
						<span>/</span>
						<span className="text-green-400">Lesson {lesson.order_index + 1}</span>
					</nav>
					<h1 className="text-2xl font-bold">{lesson.title}</h1>
				</div>
			</header>

			<main className="container mx-auto px-6 py-8 max-w-5xl">
				{progress && (
					<div className="mb-6 p-4 bg-gray-900 border border-gray-800 rounded-lg">
						<div className="flex items-center justify-between mb-2">
							<span className="text-sm text-gray-400">Your Progress</span>
							<span className="font-semibold text-green-400">{progress.mastery_percent}%</span>
						</div>
						<div className="w-full bg-gray-800 rounded-full h-2">
							<div
								className="bg-green-600 h-2 rounded-full transition-all"
								style={{ width: `${progress.mastery_percent}%` }}
							/>
						</div>
						{progress.status === 'completed' && (
							<div className="mt-2 text-sm text-green-400 flex items-center gap-2">
								<strong>Completed</strong>
							</div>
						)}
					</div>
				)}

				{lesson.description && (
					<div className="mb-8 p-6 bg-gray-900 border border-gray-800 rounded-lg">
						<h2 className="text-lg font-semibold mb-2">What you&apos;ll learn</h2>
						<p className="text-gray-300">{lesson.description}</p>
					</div>
				)}

				<LessonRendererClient
					lessonId={lesson.id}
					currentModuleId={moduleId}
					interactivityJson={interactivityJson}
				/>
			</main>
		</div>
	);
}