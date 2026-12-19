'use client';

import { useNavMenu } from '@opencals/app-bridge/react';
import { NAV_ITEMS } from '../lib/navigation';

/** Puts the app's pages under the app in the dashboard sidebar. Renders nothing. */
export function AppNavMenu() {
	useNavMenu(NAV_ITEMS);

	return null;
}
