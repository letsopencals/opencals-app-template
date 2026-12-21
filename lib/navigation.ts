import type { NavMenuItem } from '@opencals/app-bridge/protocol';

/** The app's pages, as links under the app in the dashboard sidebar; `app/layout.tsx` hands them to the provider. */
export const NAV_ITEMS: NavMenuItem[] = [
	{ label: 'Overview', path: '/' },
	{ label: 'Notes', path: '/notes' },
];
