import type { Store } from '@opencals/admin-sdk';
import { useTranslations } from '@opencals/next-intl/runtime';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@opencals/ui';

/** The store the app is open in, as the Admin API returned it. */
export function StoreCard({ store }: { store: Store }) {
	const t = useTranslations('overview');

	return (
		<Card>
			<CardHeader>
				<CardTitle>{store.name ?? t('store.unnamed', 'Unnamed store')}</CardTitle>
				<CardDescription>
					{t.rich('store.description', 'From the Admin API, with the member’s token: <code>store.get()</code>.', {
						code: (chunks) => <code>{chunks}</code>,
					})}
				</CardDescription>
			</CardHeader>
			<CardContent>
				<dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
					<dt className="text-muted-foreground">{t('store.domain', 'Domain')}</dt>
					<dd className="break-all">{store.domain ?? t('store.noDomain', 'None')}</dd>
					<dt className="text-muted-foreground">{t('store.timezone', 'Time zone')}</dt>
					<dd>{store.timezone}</dd>
					<dt className="text-muted-foreground">{t('store.currency', 'Currency')}</dt>
					<dd>{store.currencyCode ?? t('store.noCurrency', 'Not set')}</dd>
				</dl>
			</CardContent>
		</Card>
	);
}
