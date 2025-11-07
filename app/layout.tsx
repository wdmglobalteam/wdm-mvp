/**
 * --- filename: app/layout.tsx ---
 * Phase: 6
 * Status: Modified
 * Changes: Added viewport meta tag for proper mobile scaling
 */

import './globals.css';
import type { Metadata } from 'next';
import CursorEffect from '@/components/CursorEffect';
import LoadingIndicator from '@/components/LoadingIndicator';

export const metadata: Metadata = {
	title: {
		default: 'WDM',
		template: 'WDM | %s',
	},
	icons: {
		icon: '/favicon.ico',
	},
	description: 'PathMastery MVP',
	// ✅ PHASE 6: Proper mobile viewport configuration
	viewport: {
		width: 'device-width',
		initialScale: 1,
		maximumScale: 5,
		userScalable: true,
		viewportFit: 'cover', // For notch devices
	},
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="en">
			<head>
				{/* ✅ PHASE 6: Mobile optimization meta tags */}
				<meta name="mobile-web-app-capable" content="yes" />
				<meta name="apple-mobile-web-app-capable" content="yes" />
				<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
				<meta name="theme-color" content="#0a1738" />
			</head>
			<body className="min-h-screen bg-[#0a1738] text-white">
				{children}
				<CursorEffect />
			</body>
		</html>
	);
}