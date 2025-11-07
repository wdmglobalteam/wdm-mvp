/**
 * --- filename: components/admin/JsonBuilder/GradingJsonBuilder.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Visual builder for grading_json
 */

'use client';

import type { GradingJson } from '@/types/grading';
import type { Placeholder } from '@/types/lesson';
import ValidatorsEditor from './ValidatorsEditor';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface GradingJsonBuilderProps {
	value: GradingJson;
	placeholders: Placeholder[];
	onChange: (value: GradingJson) => void;
}

export default function GradingJsonBuilder({
	value,
	placeholders,
	onChange,
}: GradingJsonBuilderProps) {
	const totalWeight = value.validators.reduce((sum, v) => sum + v.weight, 0);
	const isWeightValid = Math.abs(totalWeight - 1.0) < 0.01;

	return (
		<div className="space-y-6">
			{/* Weight status banner */}
			<motion.div
				initial={{ opacity: 0, y: -10 }}
				animate={{ opacity: 1, y: 0 }}
				className={`p-4 rounded-lg border-2 flex items-center gap-3 ${
					isWeightValid
						? 'bg-green-950/30 border-green-700'
						: 'bg-yellow-950/30 border-yellow-700'
				}`}
			>
				{isWeightValid ? (
					<CheckCircle2 className="w-6 h-6 text-green-400 flex-shrink-0" />
				) : (
					<AlertCircle className="w-6 h-6 text-yellow-400 flex-shrink-0" />
				)}
				<div>
					<p className={`font-semibold ${isWeightValid ? 'text-green-300' : 'text-yellow-300'}`}>
						Total Weight: {totalWeight.toFixed(2)}
					</p>
					<p className={`text-sm ${isWeightValid ? 'text-green-400/70' : 'text-yellow-400/70'}`}>
						{isWeightValid
							? 'Weights are properly balanced'
							: 'Weights should sum to 1.0 for accurate scoring'}
					</p>
				</div>
			</motion.div>

			{/* Scoring rules */}
			<div className="bg-gray-900 border border-gray-800 rounded-lg p-6 space-y-4">
				<h3 className="text-lg font-semibold mb-4">Scoring Rules</h3>

				<div className="grid grid-cols-3 gap-4">
					<div>
						<label className="block text-sm font-medium mb-2">Pass Threshold (%)</label>
						<input
							type="number"
							min={0}
							max={100}
							value={value.scoring_rules.pass_threshold}
							onChange={(e) =>
								onChange({
									...value,
									scoring_rules: {
										...value.scoring_rules,
										pass_threshold: parseFloat(e.target.value),
									},
								})
							}
							className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-sm focus:border-[#00ff9f] focus:ring-2 focus:ring-[#00ff9f]/20 transition-all"
						/>
						<p className="text-xs text-gray-500 mt-1">Default: 98%</p>
					</div>

					<div>
						<label className="block text-sm font-medium mb-2">Precision</label>
						<input
							type="number"
							min={0}
							max={10}
							value={value.scoring_rules.precision}
							onChange={(e) =>
								onChange({
									...value,
									scoring_rules: {
										...value.scoring_rules,
										precision: parseInt(e.target.value),
									},
								})
							}
							className="w-full px-3 py-2 bg-gray-950 border border-gray-700 rounded-lg text-sm focus:border-[#00ff9f] focus:ring-2 focus:ring-[#00ff9f]/20 transition-all"
						/>
						<p className="text-xs text-gray-500 mt-1">Decimal places</p>
					</div>

					<div>
						<label className="block text-sm font-medium mb-2">Normalize Weights</label>
						<label className="flex items-center gap-2 mt-2">
							<input
								type="checkbox"
								checked={value.scoring_rules.normalizeWeights}
								onChange={(e) =>
									onChange({
										...value,
										scoring_rules: {
											...value.scoring_rules,
											normalizeWeights: e.target.checked,
										},
									})
								}
								className="w-5 h-5 rounded border-gray-700 text-[#00ff9f] focus:ring-[#00ff9f]"
							/>
							<span className="text-sm">Auto-normalize</span>
						</label>
					</div>
				</div>
			</div>

			{/* Validators */}
			<div>
				<h3 className="text-lg font-semibold mb-4">Validation Rules</h3>
				<ValidatorsEditor
					validators={value.validators}
					placeholders={placeholders}
					onChange={(validators) => onChange({ ...value, validators })}
				/>
			</div>
		</div>
	);
}