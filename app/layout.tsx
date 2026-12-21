// Opencals platform wiring: configure, don't edit.
import { OpencalsHead } from '@opencals/app-bridge-next/head';
import { OpencalsProvider } from '@opencals/app-bridge-next/react';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { NAV_ITEMS } from '../lib/navigation';
import { opencals } from '../opencals.server';
import './globals.css';

export const metadata: Metadata = { title: 'My Opencals app', robots: { index: false } };

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="en">
			<head>
				<OpencalsHead app={opencals} />
			</head>
			<body>
				<OpencalsProvider navMenu={NAV_ITEMS}>{children}</OpencalsProvider>
			</body>
		</html>
	);
}
