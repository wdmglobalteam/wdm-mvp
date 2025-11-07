/**
 * --- filename: app/module/[moduleId]/lesson/[lessonId]/page.tsx ---
 * Phase: 7
 * Status: Modified
 * Changes: Integrated new ProgressBar and LessonHeader, cleaner layout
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
			userId: currentUser.userId,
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
			<div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-4 md:p-6">
				<div className="max-w-2xl w-full">
					<div className="bg-gradient-to-br from-red-950/50 to-red-900/30 border-2 border-red-500/50 rounded-2xl p-6 md:p-8 backdrop-blur-sm">
						<div className="flex items-center gap-3 mb-4">
							<div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-red-500/20 flex items-center justify-center">
								<span className="text-xl md:text-2xl">⚠️</span>
							</div>
							<h1 className="text-2xl md:text-3xl font-bold text-red-400">
								Lesson Configuration Error
							</h1>
						</div>

						<p className="text-gray-300 text-base md:text-lg mb-6">
							This lesson hasn&apos;t been properly configured yet. Our team has been notified and will
							fix it soon.
						</p>

						<div className="bg-gray-950/50 rounded-lg p-4 mb-6">
							<p className="text-sm text-gray-400 mb-2">Technical Details:</p>
							<ul className="text-sm text-gray-500 space-y-1 list-disc list-inside">
								{validation.warnings.map((warning, i) => (
									<li key={i}>{warning}</li>
								))}
								{validation.errors.interactivity && <li>Interactivity JSON validation failed</li>}
								{validation.errors.grading && <li>Grading JSON validation failed</li>}
							</ul>
						</div>

						<div className="flex flex-col sm:flex-row gap-3 md:gap-4">
							<Link
								href="/dashboard"
								className="flex-1 bg-green-600 hover:bg-green-700 px-6 py-3 md:py-4 rounded-lg font-semibold text-center transition-colors min-h-[48px] flex items-center justify-center"
							>
								← Return to Dashboard
							</Link>
							<Link
								href={`/module/${moduleId}`}
								className="flex-1 bg-gray-700 hover:bg-gray-600 px-6 py-3 md:py-4 rounded-lg font-semibold text-center transition-colors min-h-[48px] flex items-center justify-center"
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
				metadata: progressData.metadata as Record<string, unknown> | null,
			}
		: null;

	// Render client interactive component
	return (
		<div className="min-h-screen bg-gray-950 text-white">
			<main className="container mx-auto px-4 md:px-6 py-6 md:py-8 max-w-5xl pt-[120px]">
				{lesson.description && (
					<div className="mb-6 md:mb-8 p-4 md:p-6 bg-gray-900 border border-gray-800 rounded-lg">
						<h2 className="text-base md:text-lg font-semibold mb-2">What you&apos;ll learn</h2>
						<p className="text-sm md:text-base text-gray-300">{lesson.description}</p>
					</div>
				)}

				<LessonRendererClient
					lessonId={lesson.id}
					currentModuleId={moduleId}
					interactivityJson={interactivityJson}
					moduleName={lesson.module?.name ?? 'Module'}
					lessonTitle={lesson.title}
					lessonIndex={lesson.order_index}
					initialMasteryPercent={progress?.mastery_percent}
				/>
			</main>
		</div>
	);
}