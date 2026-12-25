'use client';

import { useHostContext } from '@opencals/app-bridge/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Skeleton } from '@opencals/ui';
import { useTranslations } from 'next-intl';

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
				<CardTitle>{t('host.title')}</CardTitle>
				<CardDescription>{t('host.description')}</CardDescription>
			</CardHeader>
			<CardContent>
				{host ? (
					<dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
						<dt className="text-muted-foreground">{t('host.language')}</dt>
						<dd>{host.locale}</dd>
						<dt className="text-muted-foreground">{t('host.timezone')}</dt>
						<dd>{host.timezone}</dd>
						<dt className="text-muted-foreground">{t('host.currency')}</dt>
						<dd>{host.currency}</dd>
						<dt className="text-muted-foreground">{t('host.colorScheme')}</dt>
						<dd>{host.colorScheme ?? t('host.notSent')}</dd>
					</dl>
				) : (
					<div role="status">
						<span className="sr-only">{t('host.waiting')}</span>
						<Skeleton className="h-20 w-full" />
					</div>
				)}
			</CardContent>
		</Card>
	);
}
