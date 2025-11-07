/**
 * --- filename: lib/design-tokens.ts ---
 * Phase: 5
 * Status: New
 * Purpose: WDM design system tokens for consistent theming
 */

export const designTokens = {
	colors: {
		neonGreen: '#00ff9f',
		neonCyan: '#39e6ff',
		darkBg: '#0a1738',
		cardBg: 'rgba(15, 23, 42, 0.8)',
		borderGlow: 'rgba(0, 255, 159, 0.3)',
	},
	gradients: {
		primary: 'linear-gradient(135deg, #00ff9f 0%, #39e6ff 100%)',
		card: 'linear-gradient(145deg, rgba(0,255,159,0.1) 0%, rgba(57,230,255,0.05) 100%)',
		glow: 'radial-gradient(circle, rgba(0,255,159,0.2) 0%, transparent 70%)',
	},
	shadows: {
		glow: '0 0 20px rgba(0, 255, 159, 0.3), 0 0 40px rgba(57, 230, 255, 0.2)',
		card: '0 8px 32px rgba(0, 0, 0, 0.4)',
		elevated: '0 20px 60px rgba(0, 0, 0, 0.6)',
	},
	animations: {
		pulse: {
			duration: '2s',
			iterationCount: 'infinite',
			timingFunction: 'ease-in-out',
		},
		float: {
			duration: '3s',
			iterationCount: 'infinite',
			timingFunction: 'ease-in-out',
		},
	},
} as const;

export type DesignTokens = typeof designTokens;