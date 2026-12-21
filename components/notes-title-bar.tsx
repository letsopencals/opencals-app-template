'use client';

import { useTitleBar } from '@opencals/app-bridge/react';
import { useTranslations } from '@opencals/next-intl/runtime';

/** The dashboard title bar of the notes page, with a breadcrumb back to the overview. Renders nothing. */
export function NotesTitleBar() {
	const t = useTranslations('notes');

	useTitleBar({ title: t('pageTitle', 'Notes'), breadcrumbs: [{ label: t('breadcrumb', 'Overview'), path: '/' }] });

	return null;
}
