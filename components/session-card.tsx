import type { AppSession } from '@opencals/app-bridge-next';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@opencals/ui';
import { useTranslations } from 'next-intl';

/** Who opened the app, from the verified session token. */
export function SessionCard({ session }: { session: AppSession }) {
	const t = useTranslations('overview');

	return (
		<Card>
			<CardHeader>
				<CardTitle>{t('session.title')}</CardTitle>
				<CardDescription>{t('session.description')}</CardDescription>
			</CardHeader>
			<CardContent>
				<dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
					<dt className="text-muted-foreground">{t('session.store')}</dt>
					<dd className="font-mono break-all">{session.storeId}</dd>
					<dt className="text-muted-foreground">{t('session.member')}</dt>
					<dd className="font-mono break-all">{session.userId}</dd>
					<dt className="text-muted-foreground">{t('session.access')}</dt>
					<dd>
						<Badge variant="secondary">{session.level}</Badge>
					</dd>
				</dl>
			</CardContent>
		</Card>
	);
}
