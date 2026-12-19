import type { Store } from '@opencals/admin-sdk';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@opencals/ui';

/** The store the app is open in, as the Admin API returned it. */
export function StoreCard({ store }: { store: Store }) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>{store.name ?? 'Unnamed store'}</CardTitle>
				<CardDescription>
					From the Admin API, with the member’s token: <code>store.get()</code>.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
					<dt className="text-muted-foreground">Domain</dt>
					<dd className="break-all">{store.domain ?? 'None'}</dd>
					<dt className="text-muted-foreground">Time zone</dt>
					<dd>{store.timezone}</dd>
					<dt className="text-muted-foreground">Currency</dt>
					<dd>{store.currencyCode ?? 'Not set'}</dd>
				</dl>
			</CardContent>
		</Card>
	);
}
