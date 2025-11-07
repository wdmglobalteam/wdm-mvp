/**
 * --- filename: components/admin/LessonTable.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Lesson list with search, filter, and actions
 */

'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import type { Database } from '@/types/supabase';

type LessonRow = Database['public']['Tables']['lessons']['Row'] & {
	module?: {
		id: string;
		name: string;
	};
};

interface LessonTableProps {
	lessons: LessonRow[];
	onDelete?: (lessonId: string) => void;
	onTogglePublished?: (lessonId: string, published: boolean) => void;
}

export default function LessonTable({ lessons, onDelete, onTogglePublished }: LessonTableProps) {
	const [searchQuery, setSearchQuery] = useState('');
	const [filterPublished, setFilterPublished] = useState<'all' | 'published' | 'draft'>('all');

	// Filter and search logic
	const filteredLessons = useMemo(() => {
		return lessons.filter((lesson) => {
			// Search filter
			const matchesSearch = 
				lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
				lesson.module?.name.toLowerCase().includes(searchQuery.toLowerCase());

			// Published filter
			const matchesPublished =
				filterPublished === 'all' ||
				(filterPublished === 'published' && lesson.published) ||
				(filterPublished === 'draft' && !lesson.published);

			return matchesSearch && matchesPublished;
		});
	}, [lessons, searchQuery, filterPublished]);

	return (
		<div className="space-y-4">
			{/* Filters */}
			<div className="flex flex-col sm:flex-row gap-4">
				{/* Search */}
				<div className="flex-1 relative">
					<Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
					<input
						type="text"
						placeholder="Search lessons..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="w-full pl-10 pr-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-[#00ff9f] focus:ring-2 focus:ring-[#00ff9f]/20 transition-all"
					/>
				</div>

				{/* Published filter */}
				<div className="flex gap-2">
					{(['all', 'published', 'draft'] as const).map((filter) => (
						<button
							key={filter}
							onClick={() => setFilterPublished(filter)}
							className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
								filterPublished === filter
									? 'bg-[#00ff9f] text-black'
									: 'bg-gray-800 text-gray-400 hover:bg-gray-700'
							}`}
						>
							{filter.charAt(0).toUpperCase() + filter.slice(1)}
						</button>
					))}
				</div>
			</div>

			{/* Table */}
			<div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full">
						<thead className="bg-gray-950 border-b border-gray-800">
							<tr>
								<th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
									Lesson
								</th>
								<th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
									Module
								</th>
								<th className="px-6 py-4 text-center text-xs font-semibold text-gray-400 uppercase tracking-wider">
									Order
								</th>
								<th className="px-6 py-4 text-center text-xs font-semibold text-gray-400 uppercase tracking-wider">
									Status
								</th>
								<th className="px-6 py-4 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">
									Actions
								</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-gray-800">
							{filteredLessons.length === 0 ? (
								<tr>
									<td colSpan={5} className="px-6 py-12 text-center text-gray-500">
										No lessons found
									</td>
								</tr>
							) : (
								filteredLessons.map((lesson, index) => (
									<motion.tr
										key={lesson.id}
										initial={{ opacity: 0, y: 10 }}
										animate={{ opacity: 1, y: 0 }}
										transition={{ delay: index * 0.05 }}
										className="hover:bg-gray-800/50 transition-colors"
									>
										<td className="px-6 py-4">
											<div>
												<p className="font-medium text-white">{lesson.title}</p>
												{lesson.description && (
													<p className="text-sm text-gray-500 mt-1 line-clamp-1">
														{lesson.description}
													</p>
												)}
											</div>
										</td>
										<td className="px-6 py-4">
											<span className="text-sm text-gray-400">{lesson.module?.name || 'N/A'}</span>
										</td>
										<td className="px-6 py-4 text-center">
											<span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-800 text-sm font-semibold">
												{lesson.order_index + 1}
											</span>
										</td>
										<td className="px-6 py-4 text-center">
											<button
												onClick={() => onTogglePublished?.(lesson.id, !lesson.published)}
												className="group relative"
											>
												<motion.span
													whileHover={{ scale: 1.1 }}
													whileTap={{ scale: 0.9 }}
													className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
														lesson.published
															? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
															: 'bg-gray-700 text-gray-400 hover:bg-gray-600'
													}`}
												>
													{lesson.published ? (
														<>
															<Eye className="w-3 h-3" />
															Published
														</>
													) : (
														<>
															<EyeOff className="w-3 h-3" />
															Draft
														</>
													)}
												</motion.span>
											</button>
										</td>
										<td className="px-6 py-4">
											<div className="flex items-center justify-end gap-2">
												<Link href={`/admin/lesson/${lesson.id}/edit`}>
													<motion.button
														whileHover={{ scale: 1.1 }}
														whileTap={{ scale: 0.9 }}
														className="p-2 rounded-lg hover:bg-gray-700 text-blue-400 hover:text-blue-300 transition-colors"
														title="Edit lesson"
													>
														<Edit2 className="w-4 h-4" />
													</motion.button>
												</Link>
												<motion.button
													whileHover={{ scale: 1.1 }}
													whileTap={{ scale: 0.9 }}
													onClick={() => onDelete?.(lesson.id)}
													className="p-2 rounded-lg hover:bg-gray-700 text-red-400 hover:text-red-300 transition-colors"
													title="Delete lesson"
												>
													<Trash2 className="w-4 h-4" />
												</motion.button>
											</div>
										</td>
									</motion.tr>
								))
							)}
						</tbody>
					</table>
				</div>
			</div>

			{/* Results count */}
			<div className="text-sm text-gray-500">
				Showing {filteredLessons.length} of {lessons.length} lessons
			</div>
		</div>
	);
}