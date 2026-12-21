import type { AppSession } from '@opencals/app-bridge-next';
import { useTranslations } from '@opencals/next-intl/runtime';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@opencals/ui';

/** Who opened the app, from the verified session token. */
export function SessionCard({ session }: { session: AppSession }) {
	const t = useTranslations('overview');

	return (
		<Card>
			<CardHeader>
				<CardTitle>{t('session.title', 'Session')}</CardTitle>
				<CardDescription>{t('session.description', 'Who opened the app, verified on the server.')}</CardDescription>
			</CardHeader>
			<CardContent>
				<dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
					<dt className="text-muted-foreground">{t('session.store', 'Store')}</dt>
					<dd className="font-mono break-all">{session.storeId}</dd>
					<dt className="text-muted-foreground">{t('session.member', 'Member')}</dt>
					<dd className="font-mono break-all">{session.userId}</dd>
					<dt className="text-muted-foreground">{t('session.access', 'Access')}</dt>
					<dd>
						<Badge variant="secondary">{session.level}</Badge>
					</dd>
				</dl>
			</CardContent>
		</Card>
	);
}
