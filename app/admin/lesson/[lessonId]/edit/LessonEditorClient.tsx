/**
 * --- filename: app/admin/lesson/[lessonId]/edit/LessonEditorClient.tsx ---
 * Phase: 4
 * Status: Modified
 * Changes: Enhanced UI with split view, better tabs, live preview
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import InteractivityJsonBuilder from '@/components/admin/JsonBuilder/InteractivityJsonBuilder';
import GradingJsonBuilder from '@/components/admin/JsonBuilder/GradingJsonBuilder';
import PreviewRunner from '@/components/admin/PreviewRunner';
import type { InteractivityJson } from '@/types/lesson';
import type { GradingJson } from '@/types/grading';
import type { Database } from '@/types/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, X, Eye, Code, Settings, FileText, AlertCircle } from 'lucide-react';
import { LoadingButton } from '@/components/ui/LoadingButton';

type LessonRow = Database['public']['Tables']['lessons']['Row'];

interface LessonEditorClientProps {
	lesson: LessonRow & {
		module?: {
			id: string;
			name: string;
		} | null;
	};
}

export default function LessonEditorClient({ lesson }: LessonEditorClientProps) {
	const router = useRouter();
	const [activeTab, setActiveTab] = useState<'metadata' | 'interactivity' | 'grading' | 'preview'>(
		'metadata'
	);

	const [title, setTitle] = useState(lesson.title || '');
	const [description, setDescription] = useState(lesson.description || '');
	const [published, setPublished] = useState(lesson.published || false);
	const [interactivityJson, setInteractivityJson] = useState<InteractivityJson>(
		(lesson.interactivity_json as InteractivityJson) || {
			type: 'drag_drop',
			title: '',
			explanation: '',
			placeholders: [],
			draggables: [],
			uiHints: { maxColumns: 3, keyboardSupport: true, placeholderSize: 'medium' },
			tips: [],
		}
	);
	const [gradingJson, setGradingJson] = useState<GradingJson>(
		(lesson.grading_json as unknown as GradingJson) || {
			validators: [],
			scoring_rules: { normalizeWeights: true, precision: 2, pass_threshold: 98 },
			grading_json_version: '1.0',
		}
	);

	const [isSaving, setIsSaving] = useState(false);
	const [saveError, setSaveError] = useState<string | null>(null);
	const [saveSuccess, setSaveSuccess] = useState(false);

	const handleSave = async () => {
		setIsSaving(true);
		setSaveError(null);
		setSaveSuccess(false);

		try {
			const response = await fetch(`/api/admin/lessons/${lesson.id}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					title,
					description,
					interactivity_json: interactivityJson,
					grading_json: gradingJson,
					published,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || 'Save failed');
			}

			setSaveSuccess(true);
			setTimeout(() => {
				router.push('/admin/lessons');
				router.refresh();
			}, 1000);
		} catch (error) {
			setSaveError(error instanceof Error ? error.message : 'Unknown error');
		} finally {
			setIsSaving(false);
		}
	};

	const tabs = [
		{ key: 'metadata', label: 'Basic Info', icon: FileText },
		{ key: 'interactivity', label: 'Content', icon: Code },
		{ key: 'grading', label: 'Grading', icon: Settings },
		{ key: 'preview', label: 'Preview', icon: Eye },
	];

	return (
		<div className="min-h-screen bg-gray-950 text-white">
			{/* Header */}
			<div className="border-b border-gray-800 bg-gray-900">
				<div className="container mx-auto px-6 py-4">
					<div className="flex items-center justify-between">
						<div>
							<h1 className="text-2xl font-bold">{title || 'Edit Lesson'}</h1>
							<p className="text-sm text-gray-400 mt-1">
								Module: {lesson.module?.name || 'Unknown'}
							</p>
						</div>
						<div className="flex items-center gap-3">
							<button
								onClick={() => router.push('/admin/lessons')}
								className="px-4 py-2 text-gray-400 hover:text-white transition-colors flex items-center gap-2"
							>
								<X className="w-4 h-4" />
								Cancel
							</button>
							<LoadingButton
								onClick={handleSave}
								loading={isSaving}
								loadingText="Saving..."
								disabled={isSaving}
								size="md"
							>
								<Save className="w-4 h-4 mr-2" />
								Save Changes
							</LoadingButton>
						</div>
					</div>
				</div>
			</div>

			{/* Tabs */}
			<div className="border-b border-gray-800 bg-gray-900">
				<div className="container mx-auto px-6">
					<div className="flex gap-2">
						{tabs.map((tab) => {
							const Icon = tab.icon;
							const isActive = activeTab === tab.key;

							return (
								<button
									key={tab.key}
									onClick={() => setActiveTab(tab.key as typeof activeTab)}
									className={`relative py-4 px-6 font-semibold transition-colors flex items-center gap-2 ${
										isActive ? 'text-white' : 'text-gray-400 hover:text-white'
									}`}
								>
									<Icon className="w-4 h-4" />
									{tab.label}
									{isActive && (
										<motion.div
											layoutId="activeTab"
											className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#00ff9f] to-[#39e6ff]"
											transition={{ type: 'spring', stiffness: 500, damping: 30 }}
										/>
									)}
								</button>
							);
						})}
					</div>
				</div>
			</div>

			{/* Content */}
			<div className="container mx-auto px-6 py-8">
				{/* Status messages */}
				<AnimatePresence>
					{saveError && (
						<motion.div
							initial={{ opacity: 0, y: -10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -10 }}
							className="mb-6 p-4 bg-red-950/50 border border-red-700 rounded-lg flex items-start gap-3"
						>
							<AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
							<div>
								<p className="font-semibold text-red-300">Save Failed</p>
								<p className="text-sm text-red-200 mt-1">{saveError}</p>
							</div>
						</motion.div>
					)}

					{saveSuccess && (
						<motion.div
							initial={{ opacity: 0, y: -10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -10 }}
							className="mb-6 p-4 bg-green-950/50 border border-green-700 rounded-lg flex items-start gap-3"
						>
							<Eye className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
							<p className="text-green-300">Lesson saved successfully! Redirecting...</p>
						</motion.div>
					)}
				</AnimatePresence>

				{/* Tab content */}
				<AnimatePresence mode="wait">
					<motion.div
						key={activeTab}
						initial={{ opacity: 0, x: 20 }}
						animate={{ opacity: 1, x: 0 }}
						exit={{ opacity: 0, x: -20 }}
						transition={{ duration: 0.2 }}
					>
						{activeTab === 'metadata' && (
							<div className="max-w-4xl space-y-6">
								<div>
									<label className="block text-sm font-medium mb-2">Lesson Title *</label>
									<input
										type="text"
										value={title}
										onChange={(e) => setTitle(e.target.value)}
										className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:border-[#00ff9f] focus:ring-2 focus:ring-[#00ff9f]/20 transition-all"
										placeholder="e.g., Understanding HTML Tags"
									/>
								</div>

								<div>
									<label className="block text-sm font-medium mb-2">Description</label>
									<textarea
										value={description}
										onChange={(e) => setDescription(e.target.value)}
										rows={4}
										className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:border-[#00ff9f] focus:ring-2 focus:ring-[#00ff9f]/20 transition-all"
										placeholder="Brief description of what students will learn..."
									/>
								</div>

								<div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
									<label className="flex items-center gap-3 cursor-pointer group">
										<input
											type="checkbox"
											checked={published}
											onChange={(e) => setPublished(e.target.checked)}
											className="w-5 h-5 rounded border-gray-700 text-[#00ff9f] focus:ring-[#00ff9f]"
										/>
										<div>
											<span className="font-medium text-white group-hover:text-[#00ff9f] transition-colors">
												Publish Lesson
											</span>
											<p className="text-sm text-gray-500">
												Make this lesson visible to students
											</p>
										</div>
									</label>
								</div>
							</div>
						)}

						{activeTab === 'interactivity' && (
							<div className="max-w-6xl">
								<InteractivityJsonBuilder
									value={interactivityJson}
									onChange={setInteractivityJson}
								/>
							</div>
						)}

						{activeTab === 'grading' && (
							<div className="max-w-6xl">
								<GradingJsonBuilder
									value={gradingJson}
									placeholders={interactivityJson.placeholders}
									onChange={setGradingJson}
								/>
							</div>
						)}

						{activeTab === 'preview' && (
							<div className="max-w-6xl">
								<PreviewRunner interactivityJson={interactivityJson} gradingJson={gradingJson} />
							</div>
						)}
					</motion.div>
				</AnimatePresence>
			</div>
		</div>
	);
}