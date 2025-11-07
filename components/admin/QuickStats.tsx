/**
 * --- filename: components/admin/QuickStats.tsx ---
 * Phase: 4
 * Status: New
 * Purpose: Dashboard statistics cards
 */

'use client';

import { motion } from 'framer-motion';
import { BookOpen, Layers, Users, CheckCircle2, TrendingUp } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface Stat {
	label: string;
	value: number;
	icon: LucideIcon;
	color: string;
	trend?: {
		value: number;
		isPositive: boolean;
	};
}

interface QuickStatsProps {
	totalLessons: number;
	totalModules: number;
	totalUsers?: number;
	completionRate?: number;
}

export default function QuickStats({
	totalLessons,
	totalModules,
	totalUsers = 0,
	completionRate = 0,
}: QuickStatsProps) {
	const stats: Stat[] = [
		{
			label: 'Total Lessons',
			value: totalLessons,
			icon: BookOpen,
			color: 'from-green-500 to-emerald-600',
		},
		{
			label: 'Total Modules',
			value: totalModules,
			icon: Layers,
			color: 'from-blue-500 to-cyan-600',
		},
		{
			label: 'Active Users',
			value: totalUsers,
			icon: Users,
			color: 'from-purple-500 to-pink-600',
			trend: {
				value: 12,
				isPositive: true,
			},
		},
		{
			label: 'Completion Rate',
			value: completionRate,
			icon: CheckCircle2,
			color: 'from-orange-500 to-red-600',
			trend: {
				value: 5,
				isPositive: true,
			},
		},
	];

	return (
		<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
			{stats.map((stat, index) => {
				const Icon = stat.icon;
				return (
					<motion.div
						key={stat.label}
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: index * 0.1 }}
						whileHover={{ y: -4 }}
						className="bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-xl p-6 shadow-lg"
					>
						<div className="flex items-start justify-between mb-4">
							<div
								className={`p-3 rounded-lg bg-gradient-to-br ${stat.color} bg-opacity-10`}
							>
								<Icon className="w-6 h-6 text-white" />
							</div>
							{stat.trend && (
								<div
									className={`flex items-center gap-1 text-xs font-semibold ${
										stat.trend.isPositive ? 'text-green-400' : 'text-red-400'
									}`}
								>
									<TrendingUp className="w-3 h-3" />
									{stat.trend.value}%
								</div>
							)}
						</div>

						<div>
							<p className="text-3xl font-bold mb-1">
								{stat.label === 'Completion Rate' ? `${stat.value}%` : stat.value.toLocaleString()}
							</p>
							<p className="text-sm text-gray-500">{stat.label}</p>
						</div>
					</motion.div>
				);
			})}
		</div>
	);
}