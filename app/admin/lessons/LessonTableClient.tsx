/**
 * --- filename: app/admin/lessons/LessonTableClient.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Client component for lesson table with actions
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import LessonTable from '@/components/admin/LessonTable';
import type { Database } from '@/types/supabase';

type LessonRow = Database['public']['Tables']['lessons']['Row'] & {
	module?: {
		id: string;
		name: string;
	};
};

interface LessonTableClientProps {
	lessons: LessonRow[];
}

export default function LessonTableClient({ lessons: initialLessons }: LessonTableClientProps) {
	const router = useRouter();
	const [lessons, setLessons] = useState(initialLessons);

	const handleDelete = async (lessonId: string) => {
		if (!confirm('Are you sure you want to delete this lesson? This action cannot be undone.')) {
			return;
		}

		try {
			const response = await fetch(`/api/admin/lessons/${lessonId}`, {
				method: 'DELETE',
			});

			if (!response.ok) {
				throw new Error('Failed to delete lesson');
			}

			// Remove from local state
			setLessons((prev) => prev.filter((l) => l.id !== lessonId));
			router.refresh();
		} catch (error) {
			console.error('Delete error:', error);
			alert('Failed to delete lesson');
		}
	};

	const handleTogglePublished = async (lessonId: string, published: boolean) => {
		try {
			const response = await fetch(`/api/admin/lessons/${lessonId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ published }),
			});

			if (!response.ok) {
				throw new Error('Failed to update lesson');
			}

			// Update local state
			setLessons((prev) =>
				prev.map((l) => (l.id === lessonId ? { ...l, published } : l))
			);
			router.refresh();
		} catch (error) {
			console.error('Toggle error:', error);
			alert('Failed to update lesson');
		}
	};

	return (
		<LessonTable
			lessons={lessons}
			onDelete={handleDelete}
			onTogglePublished={handleTogglePublished}
		/>
	);
}