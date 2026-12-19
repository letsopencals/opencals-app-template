'use client';

import { useTitleBar } from '@opencals/app-bridge/react';

/** The dashboard title bar of the notes page, with a breadcrumb back to the overview. Renders nothing. */
export function NotesTitleBar() {
	useTitleBar({ title: 'Notes', breadcrumbs: [{ label: 'Overview', path: '/' }] });

	return null;
}
