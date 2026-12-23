// Opencals platform wiring: configure, don't edit.
import { OpencalsExtensionLayout } from '@opencals/app-bridge-next/react';
import type { ReactNode } from 'react';

/**
 * The dashboard extensions: pages the dashboard frames on its own pages, as a block or in an action's dialog. They
 * have no title bar and no sidebar links, and the dashboard sizes the frame to their content, so nothing here may
 * take the viewport's height.
 */
export default function ExtensionsLayout({ children }: { children: ReactNode }) {
	return <OpencalsExtensionLayout>{children}</OpencalsExtensionLayout>;
}
