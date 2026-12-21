'use client';

import { useTitleBar } from '@opencals/app-bridge/react';
import { useRouter } from 'next/navigation';

const NOTES_PATH = '/notes';

/**
 * The dashboard title bar of the overview, with a button that opens the notes page. Renders nothing. A plain
 * `router.push` is enough: `<OpencalsProvider>` reports each route change to the dashboard's address bar.
 */
export function OverviewTitleBar() {
	const router = useRouter();

	useTitleBar({ title: 'Overview', primaryAction: { id: 'write-note', label: 'Write a note' } }, (id) => {
		if (id === 'write-note') {
			router.push(NOTES_PATH);
		}
	});

	return null;
}
