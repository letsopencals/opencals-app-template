// Opencals platform wiring: configure, don't edit.
import { OpencalsHead } from '@opencals/app-bridge-next/head';
import { OpencalsProvider } from '@opencals/app-bridge-next/react';
import { NextIntlClientProvider } from '@opencals/next-intl/runtime';
import { getLocale, getTranslations } from '@opencals/next-intl/server';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { opencals } from '../opencals.server';
import './globals.css';

export const metadata: Metadata = { title: 'My Opencals app', robots: { index: false } };

export default async function RootLayout({ children }: { children: ReactNode }) {
	const locale = await getLocale();
	const t = await getTranslations('app');

	return (
		<html lang={locale}>
			<head>
				<OpencalsHead app={opencals} />
			</head>
			<body>
				<NextIntlClientProvider>
					{/* The app's pages, as links under the app in the dashboard sidebar. */}
					<OpencalsProvider
						navMenu={[
							{ label: t('nav.overview', 'Overview'), path: '/' },
							{ label: t('nav.notes', 'Notes'), path: '/notes' },
						]}
					>
						{children}
					</OpencalsProvider>
				</NextIntlClientProvider>
			</body>
		</html>
	);
}
