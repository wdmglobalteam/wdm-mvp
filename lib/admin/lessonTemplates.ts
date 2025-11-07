/**
 * --- filename: lib/admin/lessonTemplates.ts ---
 * Phase: 4
 * Status: New
 * Purpose: Pre-built lesson templates for quick creation
 */

import type { InteractivityJson } from '@/types/lesson';
import type { GradingJson } from '@/types/grading';

export interface LessonTemplate {
	id: string;
	name: string;
	description: string;
	category: 'drag-drop' | 'mcq' | 'code' | 'custom';
	interactivityJson: InteractivityJson;
	gradingJson: GradingJson;
}

export const lessonTemplates: LessonTemplate[] = [
	{
		id: 'html-basic',
		name: 'HTML Tag Structure',
		description: 'Basic drag-drop for HTML tag ordering',
		category: 'drag-drop',
		interactivityJson: {
			type: 'drag_drop',
			title: 'Arrange HTML Tags',
			explanation: '<p>Drag the HTML tags to build a valid document structure.</p>',
			placeholders: [
				{ id: 'ph1', slotIndex: 0, indentLevel: 0 },
				{ id: 'ph2', slotIndex: 1, indentLevel: 1 },
				{ id: 'ph3', slotIndex: 2, indentLevel: 1 },
				{ id: 'ph4', slotIndex: 3, indentLevel: 0 },
			],
			draggables: [
				{ id: 'd1', label: '<html>', payload: '<html>' },
				{ id: 'd2', label: '<head>', payload: '<head>' },
				{ id: 'd3', label: '<body>', payload: '<body>' },
				{ id: 'd4', label: '</html>', payload: '</html>' },
			],
			uiHints: {
				maxColumns: 2,
				keyboardSupport: true,
				placeholderSize: 'medium',
			},
			tips: [
				'HTML documents start with the <html> tag',
				'The <head> section contains metadata',
				'The <body> section contains visible content',
			],
		},
		gradingJson: {
			validators: [
				{ id: 'v1', type: 'equals', target: 'ph1', expected: ['<html>'], weight: 0.25 },
				{ id: 'v2', type: 'equals', target: 'ph2', expected: ['<head>'], weight: 0.25 },
				{ id: 'v3', type: 'equals', target: 'ph3', expected: ['<body>'], weight: 0.25 },
				{ id: 'v4', type: 'equals', target: 'ph4', expected: ['</html>'], weight: 0.25 },
			],
			scoring_rules: {
				normalizeWeights: true,
				precision: 2,
				pass_threshold: 98,
			},
			grading_json_version: '1.0',
		},
	},
	{
		id: 'css-properties',
		name: 'CSS Property Matching',
		description: 'Match CSS properties to their correct values',
		category: 'drag-drop',
		interactivityJson: {
			type: 'drag_drop',
			title: 'Match CSS Properties',
			explanation: '<p>Drag the correct CSS values to match each property.</p>',
			placeholders: [
				{ id: 'ph1', slotIndex: 0, indentLevel: 0 },
				{ id: 'ph2', slotIndex: 1, indentLevel: 0 },
				{ id: 'ph3', slotIndex: 2, indentLevel: 0 },
			],
			draggables: [
				{ id: 'd1', label: 'red', payload: 'red' },
				{ id: 'd2', label: '20px', payload: '20px' },
				{ id: 'd3', label: 'bold', payload: 'bold' },
			],
			uiHints: {
				maxColumns: 3,
				keyboardSupport: true,
				placeholderSize: 'medium',
			},
			tips: [
				'Color property accepts color values',
				'Font-size uses pixel or em values',
				'Font-weight can be normal, bold, or numeric',
			],
		},
		gradingJson: {
			validators: [
				{ id: 'v1', type: 'equals', target: 'ph1', expected: ['red'], weight: 0.33 },
				{ id: 'v2', type: 'equals', target: 'ph2', expected: ['20px'], weight: 0.33 },
				{ id: 'v3', type: 'equals', target: 'ph3', expected: ['bold'], weight: 0.34 },
			],
			scoring_rules: {
				normalizeWeights: true,
				precision: 2,
				pass_threshold: 98,
			},
			grading_json_version: '1.0',
		},
	},
	{
		id: 'nested-structure',
		name: 'Nested HTML Elements',
		description: 'Complex nested structure with indentation',
		category: 'drag-drop',
		interactivityJson: {
			type: 'drag_drop',
			title: 'Build Nested Structure',
			explanation: '<p>Create a properly nested HTML structure with correct indentation.</p>',
			placeholders: [
				{ id: 'ph1', slotIndex: 0, indentLevel: 0 },
				{ id: 'ph2', slotIndex: 1, indentLevel: 1 },
				{ id: 'ph3', slotIndex: 2, indentLevel: 2 },
				{ id: 'ph4', slotIndex: 3, indentLevel: 1 },
				{ id: 'ph5', slotIndex: 4, indentLevel: 0 },
			],
			draggables: [
				{ id: 'd1', label: '<div>', payload: '<div>' },
				{ id: 'd2', label: '<section>', payload: '<section>' },
				{ id: 'd3', label: '<p>Text</p>', payload: '<p>Text</p>' },
				{ id: 'd4', label: '</section>', payload: '</section>' },
				{ id: 'd5', label: '</div>', payload: '</div>' },
			],
			uiHints: {
				maxColumns: 2,
				keyboardSupport: true,
				placeholderSize: 'large',
			},
			tips: [
				'Outer tags should have indent level 0',
				'Nested tags should increase indent',
				'Always close tags in reverse order',
			],
		},
		gradingJson: {
			validators: [
				{ id: 'v1', type: 'equals', target: 'ph1', expected: ['<div>'], weight: 0.2 },
				{ id: 'v2', type: 'equals', target: 'ph2', expected: ['<section>'], weight: 0.2 },
				{ id: 'v3', type: 'equals', target: 'ph3', expected: ['<p>Text</p>'], weight: 0.2 },
				{ id: 'v4', type: 'equals', target: 'ph4', expected: ['</section>'], weight: 0.2 },
				{ id: 'v5', type: 'equals', target: 'ph5', expected: ['</div>'], weight: 0.2 },
			],
			scoring_rules: {
				normalizeWeights: true,
				precision: 2,
				pass_threshold: 98,
			},
			grading_json_version: '1.0',
		},
	},
	{
		id: 'blank-canvas',
		name: 'Blank Canvas',
		description: 'Start from scratch',
		category: 'custom',
		interactivityJson: {
			type: 'drag_drop',
			title: 'New Lesson',
			explanation: '<p>Add your explanation here.</p>',
			placeholders: [],
			draggables: [],
			uiHints: {
				maxColumns: 3,
				keyboardSupport: true,
				placeholderSize: 'medium',
			},
			tips: [],
		},
		gradingJson: {
			validators: [],
			scoring_rules: {
				normalizeWeights: true,
				precision: 2,
				pass_threshold: 98,
			},
			grading_json_version: '1.0',
		},
	},
];

export function getTemplateById(id: string): LessonTemplate | undefined {
	return lessonTemplates.find((t) => t.id === id);
}

export function getTemplatesByCategory(category: string): LessonTemplate[] {
	return lessonTemplates.filter((t) => t.category === category);
}