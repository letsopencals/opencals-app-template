'use client';

import { useTitleBar } from '@opencals/app-bridge/react';
import { useTranslations } from 'next-intl';

/** The dashboard title bar of the notes page, with a breadcrumb back to the overview. Renders nothing. */
export function NotesTitleBar() {
	const t = useTranslations('notes');

	useTitleBar({ title: t('pageTitle'), breadcrumbs: [{ label: t('breadcrumb'), path: '/' }] });

	return null;
}
