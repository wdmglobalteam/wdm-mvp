/**
 * --- filename: app/admin/lesson/new/NewLessonClient.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Client component for creating new lessons
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import LessonTemplates from '@/components/admin/LessonTemplates';
import { LoadingButton } from '@/components/ui/LoadingButton';
import type { LessonTemplate } from '@/lib/admin/lessonTemplates';
import { ArrowLeft, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface NewLessonClientProps {
	modules: Array<{
		id: string;
		name: string;
		realm?: { name: string } | null;
	}>;
	preselectedModuleId?: string;
}

export default function NewLessonClient({
	modules,
	preselectedModuleId,
}: NewLessonClientProps) {
	const router = useRouter();
	const [step, setStep] = useState<'template' | 'details'>('template');
	const [selectedTemplate, setSelectedTemplate] = useState<LessonTemplate | null>(null);
	const [moduleId, setModuleId] = useState(preselectedModuleId || '');
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [isCreating, setIsCreating] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const handleTemplateSelect = (template: LessonTemplate) => {
		setSelectedTemplate(template);
		setTitle(template.name);
		setStep('details');
	};

	const handleCreate = async () => {
		if (!moduleId || !title || !selectedTemplate) {
			setError('Please fill in all required fields');
			return;
		}

		setIsCreating(true);
		setError(null);

		try {
			// Get highest order_index in module
			const orderIndexResponse = await fetch(
				`/api/admin/lessons?moduleId=${moduleId}`
			);
			const { lessons } = await orderIndexResponse.json();
			const maxOrderIndex = lessons?.length
				? Math.max(...lessons.map((l: { order_index: number }) => l.order_index))
				: -1;

			// Create lesson
			const response = await fetch('/api/admin/lessons', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					module_id: moduleId,
					title,
					description,
					order_index: maxOrderIndex + 1,
					interactivity_json: selectedTemplate.interactivityJson,
					grading_json: selectedTemplate.gradingJson,
					published: false,
				}),
			});

			const data = await response.json();

			if (!response.ok) {
				throw new Error(data.error || 'Failed to create lesson');
			}

			// Redirect to edit page
			router.push(`/admin/lesson/${data.lesson.id}/edit`);
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Unknown error');
			setIsCreating(false);
		}
	};

	return (
		<div className="min-h-screen bg-gray-950 text-white">
			{/* Header */}
			<div className="border-b border-gray-800 bg-gray-900">
				<div className="container mx-auto px-6 py-4">
					<div className="flex items-center gap-4">
						<Link href="/admin/lessons">
							<button className="p-2 rounded-lg hover:bg-gray-800 transition-colors">
								<ArrowLeft className="w-5 h-5 text-gray-400" />
							</button>
						</Link>
						<div>
							<h1 className="text-2xl font-bold flex items-center gap-2">
								<Sparkles className="w-6 h-6 text-[#00ff9f]" />
								Create New Lesson
							</h1>
							<p className="text-sm text-gray-400 mt-1">
								{step === 'template'
									? 'Choose a template to get started'
									: 'Fill in lesson details'}
							</p>
						</div>
					</div>
				</div>
			</div>

			{/* Content */}
			<div className="container mx-auto px-6 py-8">
				<div className="max-w-4xl mx-auto">
					{/* Progress indicator */}
					<div className="mb-8 flex items-center gap-4">
						<div
							className={`flex items-center gap-2 ${
								step === 'template' ? 'text-[#00ff9f]' : 'text-gray-500'
							}`}
						>
							<div
								className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
									step === 'template' ? 'bg-[#00ff9f] text-black' : 'bg-gray-800'
								}`}
							>
								1
							</div>
							<span className="text-sm font-medium">Choose Template</span>
						</div>
						<div className="flex-1 h-px bg-gray-800" />
						<div
							className={`flex items-center gap-2 ${
								step === 'details' ? 'text-[#00ff9f]' : 'text-gray-500'
							}`}
						>
							<div
								className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
									step === 'details' ? 'bg-[#00ff9f] text-black' : 'bg-gray-800'
								}`}
							>
								2
							</div>
							<span className="text-sm font-medium">Lesson Details</span>
						</div>
					</div>

					{/* Error display */}
					{error && (
						<div className="mb-6 p-4 bg-red-950/50 border border-red-700 rounded-lg text-red-200">
							{error}
						</div>
					)}

					<AnimatePresence mode="wait">
						{step === 'template' && (
							<motion.div
								key="template"
								initial={{ opacity: 0, x: -20 }}
								animate={{ opacity: 1, x: 0 }}
								exit={{ opacity: 0, x: 20 }}
							>
								<LessonTemplates onSelect={handleTemplateSelect} />
							</motion.div>
						)}

						{step === 'details' && (
							<motion.div
								key="details"
								initial={{ opacity: 0, x: 20 }}
								animate={{ opacity: 1, x: 0 }}
								exit={{ opacity: 0, x: -20 }}
								className="space-y-6"
							>
								{/* Selected template info */}
								<div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
									<div className="flex items-center justify-between">
										<div>
											<p className="text-sm text-gray-500 mb-1">Selected Template</p>
											<p className="text-lg font-semibold text-[#00ff9f]">
												{selectedTemplate?.name}
											</p>
										</div>
										<button
											onClick={() => setStep('template')}
											className="text-sm text-gray-400 hover:text-white transition-colors"
										>
											Change
										</button>
									</div>
								</div>

								{/* Module selection */}
								<div>
									<label className="block text-sm font-medium mb-2">
										Module *
									</label>
									<select
										value={moduleId}
										onChange={(e) => setModuleId(e.target.value)}
										className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:border-[#00ff9f] focus:ring-2 focus:ring-[#00ff9f]/20 transition-all"
									>
										<option value="">Select a module...</option>
										{modules.map((module) => (
											<option key={module.id} value={module.id}>
												{module.realm?.name} - {module.name}
											</option>
										))}
									</select>
								</div>

								{/* Lesson title */}
								<div>
									<label className="block text-sm font-medium mb-2">
										Lesson Title *
									</label>
									<input
										type="text"
										value={title}
										onChange={(e) => setTitle(e.target.value)}
										className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:border-[#00ff9f] focus:ring-2 focus:ring-[#00ff9f]/20 transition-all"
										placeholder="e.g., Understanding HTML Tags"
									/>
								</div>

								{/* Lesson description */}
								<div>
									<label className="block text-sm font-medium mb-2">
										Description
									</label>
									<textarea
										value={description}
										onChange={(e) => setDescription(e.target.value)}
										rows={4}
										className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg focus:border-[#00ff9f] focus:ring-2 focus:ring-[#00ff9f]/20 transition-all"
										placeholder="Brief description of what students will learn..."
									/>
								</div>

								{/* Action buttons */}
								<div className="flex gap-3">
									<button
										onClick={() => setStep('template')}
										className="px-6 py-3 border border-gray-700 rounded-lg hover:bg-gray-800 transition-colors"
									>
										Back
									</button>
									<LoadingButton
										onClick={handleCreate}
										loading={isCreating}
										loadingText="Creating..."
										disabled={!moduleId || !title || isCreating}
										className="flex-1"
									>
										Create Lesson
									</LoadingButton>
								</div>
							</motion.div>
						)}
					</AnimatePresence>
				</div>
			</div>
		</div>
	);
}