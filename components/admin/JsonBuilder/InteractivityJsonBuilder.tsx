/**
 * --- filename: components/admin/JsonBuilder/InteractivityJsonBuilder.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Visual builder for interactivity_json
 */

'use client';

import { useState } from 'react';
import type { InteractivityJson } from '@/types/lesson';
import PlaceholdersEditor from './PlaceholdersEditor';
import DraggablesEditor from './DraggablesEditor';
import { motion } from 'framer-motion';
import { Info, Lightbulb } from 'lucide-react';

interface InteractivityJsonBuilderProps {
	value: InteractivityJson;
	onChange: (value: InteractivityJson) => void;
}

export default function InteractivityJsonBuilder({
	value,
	onChange,
}: InteractivityJsonBuilderProps) {
	const [activeSection, setActiveSection] = useState<'basic' | 'placeholders' | 'draggables'>('basic');

	return (
		<div className="space-y-6">
			{/* Section tabs */}
			<div className="flex gap-2 border-b border-gray-700">
				{[
					{ key: 'basic', label: 'Basic Info' },
					{ key: 'placeholders', label: 'Drop Zones' },
					{ key: 'draggables', label: 'Draggable Items' },
				].map((section) => (
					<button
						key={section.key}
						onClick={() => setActiveSection(section.key as typeof activeSection)}
						className={`px-4 py-2 font-medium transition-colors border-b-2 ${
							activeSection === section.key
								? 'border-[#00ff9f] text-white'
								: 'border-transparent text-gray-400 hover:text-gray-300'
						}`}
					>
						{section.label}
					</button>
				))}
			</div>

			{/* Basic info section */}
			{activeSection === 'basic' && (
				<motion.div
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: 1, y: 0 }}
					className="space-y-4"
				>
					<div>
						<label className="block text-sm font-medium mb-2">Lesson Title</label>
						<input
							type="text"
							value={value.title}
							onChange={(e) => onChange({ ...value, title: e.target.value })}
							className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:border-[#00ff9f] focus:ring-2 focus:ring-[#00ff9f]/20 transition-all"
							placeholder="e.g., Build Your First HTML Page"
						/>
					</div>

					<div>
						<label className="block text-sm font-medium mb-2 flex items-center gap-2">
							Explanation (HTML/Markdown)
							<Info className="w-4 h-4 text-gray-500" />
						</label>
						<textarea
							value={value.explanation}
							onChange={(e) => onChange({ ...value, explanation: e.target.value })}
							rows={6}
							className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:border-[#00ff9f] focus:ring-2 focus:ring-[#00ff9f]/20 transition-all font-mono text-sm"
							placeholder="<p>Drag the correct HTML tags to build a valid document structure.</p>"
						/>
						<p className="text-xs text-gray-500 mt-1">Supports HTML formatting</p>
					</div>

					<div>
						<label className="block text-sm font-medium mb-2 flex items-center gap-2">
							<Lightbulb className="w-4 h-4 text-yellow-500" />
							Tips (Optional)
						</label>
						<div className="space-y-2">
							{value.tips?.map((tip, index) => (
								<div key={index} className="flex gap-2">
									<input
										type="text"
										value={tip}
										onChange={(e) => {
											const newTips = [...(value.tips || [])];
											newTips[index] = e.target.value;
											onChange({ ...value, tips: newTips });
										}}
										className="flex-1 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-sm focus:border-[#00ff9f] focus:ring-2 focus:ring-[#00ff9f]/20 transition-all"
										placeholder="Enter a helpful tip..."
									/>
									<button
										onClick={() => {
											const newTips = value.tips?.filter((_, i) => i !== index);
											onChange({ ...value, tips: newTips });
										}}
										className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
									>
										Remove
									</button>
								</div>
							))}
							<button
								onClick={() => {
									onChange({ ...value, tips: [...(value.tips || []), ''] });
								}}
								className="text-sm text-[#00ff9f] hover:text-[#39e6ff] transition-colors"
							>
								+ Add Tip
							</button>
						</div>
					</div>

					<div className="grid grid-cols-3 gap-4">
						<div>
							<label className="block text-sm font-medium mb-2">Max Columns</label>
							<input
								type="number"
								min={1}
								max={6}
								value={value.uiHints.maxColumns}
								onChange={(e) =>
									onChange({
										...value,
										uiHints: { ...value.uiHints, maxColumns: parseInt(e.target.value) },
									})
								}
								className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-sm focus:border-[#00ff9f] focus:ring-2 focus:ring-[#00ff9f]/20 transition-all"
							/>
						</div>

						<div>
							<label className="block text-sm font-medium mb-2">Placeholder Size</label>
							<select
								value={value.uiHints.placeholderSize}
								onChange={(e) =>
									onChange({
										...value,
										uiHints: { ...value.uiHints, placeholderSize: e.target.value },
									})
								}
								className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-sm focus:border-[#00ff9f] focus:ring-2 focus:ring-[#00ff9f]/20 transition-all"
							>
								<option value="small">Small</option>
								<option value="medium">Medium</option>
								<option value="large">Large</option>
							</select>
						</div>

						<div>
							<label className="block text-sm font-medium mb-2">Keyboard Support</label>
							<label className="flex items-center gap-2 mt-2">
								<input
									type="checkbox"
									checked={value.uiHints.keyboardSupport}
									onChange={(e) =>
										onChange({
											...value,
											uiHints: { ...value.uiHints, keyboardSupport: e.target.checked },
										})
									}
									className="w-5 h-5 rounded border-gray-700 text-[#00ff9f] focus:ring-[#00ff9f]"
								/>
								<span className="text-sm">Enable</span>
							</label>
						</div>
					</div>
				</motion.div>
			)}

			{/* Placeholders section */}
			{activeSection === 'placeholders' && (
				<motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
					<PlaceholdersEditor
						placeholders={value.placeholders}
						onChange={(placeholders) => onChange({ ...value, placeholders })}
					/>
				</motion.div>
			)}

			{/* Draggables section */}
			{activeSection === 'draggables' && (
				<motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
					<DraggablesEditor
						draggables={value.draggables}
						onChange={(draggables) => onChange({ ...value, draggables })}
					/>
				</motion.div>
			)}
		</div>
	);
}