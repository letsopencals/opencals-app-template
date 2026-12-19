'use client';

import { useNavigate, useTitleBar } from '@opencals/app-bridge/react';
import { useRouter } from 'next/navigation';

const NOTES_PATH = '/notes';

/** The dashboard title bar of the overview, with a button that opens the notes page. Renders nothing. */
export function OverviewTitleBar() {
	const router = useRouter();
	const navigate = useNavigate();

	useTitleBar({ title: 'Overview', primaryAction: { id: 'write-note', label: 'Write a note' } }, (id) => {
		if (id === 'write-note') {
			router.push(NOTES_PATH);
			// The dashboard's address bar follows the app only when the app reports where it went.
			navigate(NOTES_PATH);
		}
	});

	return null;
}
