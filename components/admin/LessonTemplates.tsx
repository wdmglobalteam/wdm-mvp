/**
 * --- filename: components/admin/LessonTemplates.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Template selector for quick lesson creation
 */

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { lessonTemplates, type LessonTemplate } from '@/lib/admin/lessonTemplates';
import { Check, Sparkles } from 'lucide-react';

interface LessonTemplatesProps {
	onSelect: (template: LessonTemplate) => void;
}

export default function LessonTemplates({ onSelect }: LessonTemplatesProps) {
	const [selectedId, setSelectedId] = useState<string | null>(null);

	const handleSelect = (template: LessonTemplate) => {
		setSelectedId(template.id);
		onSelect(template);
	};

	return (
		<div className="space-y-4">
			<div className="flex items-center gap-2 mb-4">
				<Sparkles className="w-5 h-5 text-[#00ff9f]" />
				<h3 className="text-lg font-semibold">Choose a Template</h3>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				{lessonTemplates.map((template) => {
					const isSelected = selectedId === template.id;

					return (
						<motion.button
							key={template.id}
							onClick={() => handleSelect(template)}
							whileHover={{ scale: 1.02 }}
							whileTap={{ scale: 0.98 }}
							className={`relative text-left p-6 rounded-xl border-2 transition-all ${
								isSelected
									? 'border-[#00ff9f] bg-[#00ff9f]/10'
									: 'border-gray-700 bg-gray-900 hover:border-gray-600'
							}`}
						>
							{/* Category badge */}
							<div className="flex items-center justify-between mb-3">
								<span className="text-xs uppercase tracking-wider text-gray-500">
									{template.category}
								</span>
								<AnimatePresence>
									{isSelected && (
										<motion.div
											initial={{ scale: 0 }}
											animate={{ scale: 1 }}
											exit={{ scale: 0 }}
											className="w-6 h-6 rounded-full bg-[#00ff9f] flex items-center justify-center"
										>
											<Check className="w-4 h-4 text-black" />
										</motion.div>
									)}
								</AnimatePresence>
							</div>

							{/* Template info */}
							<h4 className="text-lg font-semibold mb-2">{template.name}</h4>
							<p className="text-sm text-gray-400">{template.description}</p>

							{/* Content preview */}
							<div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
								<span>{template.interactivityJson.placeholders.length} placeholders</span>
								<span>•</span>
								<span>{template.interactivityJson.draggables.length} draggables</span>
							</div>
						</motion.button>
					);
				})}
			</div>
		</div>
	);
}