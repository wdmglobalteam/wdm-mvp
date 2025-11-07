/**
 * --- filename: app/dashboard/page.tsx ---
 * Phase: 5
 * Status: Modified + Fixed
 * Changes: Added strict null guards and type narrowing for `path` to fix TS and runtime errors.
 */

import { redirect } from 'next/navigation';
import DashboardShell from '@/components/dashboard/DashboardShell';
import EnrollmentCard from '@/components/dashboard/EnrollmentCard';
import type { PathWithHierarchy } from '@/types/supabase';
import { sessionService } from '@/lib/server/sessionService';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { getNextLessonInModule } from '@/lib/data/enrollment';

export default async function DashboardPage() {
	const user = await sessionService.getCurrentUser();
	if (!user) redirect('/auth');

	const supabase = getSupabaseAdmin();

	// ✅ PHASE 3: Parallel data fetching (3x faster)
	const [profileResult, enrollmentResult, pathResult] = await Promise.all([
		supabase
			.from('profiles')
			.select('registration_completed, payment_status')
			.eq('id', user.userId)
			.single(),

		supabase.from('enrollments').select('*').eq('user_id', user.userId).single(),

		supabase
			.from('paths')
			.select(
				`
        id,
        name,
        slug,
        description,
        pillars (
          id,
          name,
          description,
          order_index,
          realms (
            id,
            name,
            description,
            order_index,
            modules (
              id,
              name,
              description,
              order_index,
              lessons (
                id,
                title,
                order_index,
                published
              )
            )
          )
        )
      `
			)
			.eq('slug', 'frontend-fundamentals')
			.eq('published', true)
			.single<PathWithHierarchy>(),
	]);

	const profile = profileResult.data;
	const enrollment = enrollmentResult.data;
	const path = pathResult.data;

	// Guard checks
	if (!profile?.registration_completed) redirect('/onboarding');
	if (profile?.payment_status !== 'paid') redirect('/paywall');

	// ✅ FIX 1: Ensure we safely handle null or undefined path.
	// This prevents TS error 18047 + runtime "Cannot read properties of null" crash.
	if (!path) {
		console.error('❌ No path data found. Supabase returned:', pathResult.error);
		return (
			<div className="flex items-center justify-center min-h-screen text-red-600">
				<h1>Error Loading Learning Path</h1>
				<p className="mt-2 text-sm text-gray-400">
					The learning path couldn’t be loaded. Please ensure the path
					<code className="px-1 text-xs text-gray-300">
						&quot;frontend-development&quot;
					</code>{' '}
					exists and is published in Supabase.
				</p>
			</div>
		);
	}

	// ✅ FIX 2: Explicitly narrow the type so TS knows path is non-null from this point on.
	const safePath: PathWithHierarchy = path;

	// Compute allowedLessonByModule
	const modulesList: { id: string }[] = [];
	for (const pillar of safePath.pillars || []) {
		for (const realm of pillar.realms || []) {
			for (const moduleItem of realm.modules || []) {
				modulesList.push({ id: moduleItem.id });
			}
		}
	}

	// ✅ PHASE 3: Parallel lesson unlocking checks
	const allowedPairs = await Promise.all(
		modulesList.map(async (m) => {
			try {
				const next = await getNextLessonInModule(user.userId, m.id);
				return { moduleId: m.id, nextLessonId: next ?? null };
			} catch (err) {
				console.error(`Error fetching next lesson for module ${m.id}:`, err);
				return { moduleId: m.id, nextLessonId: null };
			}
		})
	);

	const allowedLessonByModule: Record<string, string | null> = {};
	allowedPairs.forEach((p) => (allowedLessonByModule[p.moduleId] = p.nextLessonId));

	// Show enrollment card if not enrolled
	if (!enrollment) {
		return (
			<div className="min-h-screen bg-gray-950 text-white">
				<div className="container mx-auto px-4 py-8">
					<EnrollmentCard hierarchy={safePath} userId={user.userId} />
				</div>
			</div>
		);
	}

	return (
		<DashboardShell
			hierarchy={safePath}
			enrollment={enrollment}
			userId={user.userId}
			allowedLessonByModule={allowedLessonByModule}
		/>
	);
}
