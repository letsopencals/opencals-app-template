'use client';

import { useTitleBar } from '@opencals/app-bridge/react';
import { useTranslations } from '@opencals/next-intl/runtime';
import { useRouter } from 'next/navigation';

const NOTES_PATH = '/notes';

/**
 * The dashboard title bar of the overview, with a button that opens the notes page. Renders nothing. A plain
 * `router.push` is enough: `<OpencalsProvider>` reports each route change to the dashboard's address bar.
 */
export function OverviewTitleBar() {
	const router = useRouter();
	const t = useTranslations('overview');

	useTitleBar(
		{ title: t('pageTitle', 'Overview'), primaryAction: { id: 'write-note', label: t('writeNote', 'Write a note') } },
		(id) => {
			if (id === 'write-note') {
				router.push(NOTES_PATH);
			}
		},
	);

	return null;
}
