'use client';

import { useHostContext } from '@opencals/app-bridge/react';
import { useTranslations } from '@opencals/next-intl/runtime';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Skeleton } from '@opencals/ui';

/**
 * What the dashboard says about where the app is open. Its theme needs no code: the provider in the root layout
 * writes the dashboard's colours onto this page and sets the `dark` class on `<html>` while the dashboard is dark, so
 * the cards and any `dark:` utility follow the dashboard, not the device's setting.
 */
export function HostContextCard() {
	const host = useHostContext();
	const t = useTranslations('overview');

	return (
		<Card>
			<CardHeader>
				<CardTitle>{t('host.title', 'Dashboard')}</CardTitle>
				<CardDescription>
					{t('host.description', 'Sent by the dashboard around the app, with its theme.')}
				</CardDescription>
			</CardHeader>
			<CardContent>
				{host ? (
					<dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
						<dt className="text-muted-foreground">{t('host.language', 'Language')}</dt>
						<dd>{host.locale}</dd>
						<dt className="text-muted-foreground">{t('host.timezone', 'Time zone')}</dt>
						<dd>{host.timezone}</dd>
						<dt className="text-muted-foreground">{t('host.currency', 'Currency')}</dt>
						<dd>{host.currency}</dd>
						<dt className="text-muted-foreground">{t('host.colorScheme', 'Colour scheme')}</dt>
						<dd>{host.colorScheme ?? t('host.notSent', 'Not sent')}</dd>
					</dl>
				) : (
					<div role="status">
						<span className="sr-only">{t('host.waiting', 'Waiting for the dashboard…')}</span>
						<Skeleton className="h-20 w-full" />
					</div>
				)}
			</CardContent>
		</Card>
	);
}
