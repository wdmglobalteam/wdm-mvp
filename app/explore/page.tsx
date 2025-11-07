/**
 * --- filename: app/explore/page.tsx ---
 * Phase: 7
 * Status: New
 * Purpose: Explore page - showcase paths, demo lesson, testimonials
 */

import { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase/server';
import ExploreClient from './ExploreClient';

export const metadata: Metadata = {
	title: 'Explore Learning Paths | WDM PathMastery',
	description:
		'Discover comprehensive web development learning paths. Interactive lessons, hands-on projects, and structured curriculum.',
};

export default async function ExplorePage() {
	const supabase = createServerClient();

	// Fetch published paths with stats
	const { data: paths } = await supabase
		.from('paths')
		.select(
			`
      id,
      name,
      slug,
      description,
      order_index,
      pillars!inner (
        id,
        realms!inner (
          id,
          modules!inner (
            id,
            lessons!inner (
              id
            )
          )
        )
      )
    `
		)
		.eq('published', true)
		.eq('pillars.published', true)
		.eq('pillars.realms.published', true)
		.eq('pillars.realms.modules.published', true)
		.eq('pillars.realms.modules.lessons.published', true)
		.order('order_index');

	// Count total lessons per path
	const pathsWithCounts = (paths ?? []).map((path) => {
		const lessonCount =
			path.pillars?.reduce((total, pillar) => {
				return (
					total +
					(pillar.realms?.reduce((realmTotal, realm) => {
						return (
							realmTotal +
							(realm.modules?.reduce((moduleTotal, module) => {
								return moduleTotal + (module.lessons?.length ?? 0);
							}, 0) ?? 0)
						);
					}, 0) ?? 0)
				);
			}, 0) ?? 0;

		return {
			id: path.id,
			name: path.name,
			slug: path.slug,
			description: path.description,
			lessonCount,
		};
	});

	return <ExploreClient paths={pathsWithCounts} />;
}