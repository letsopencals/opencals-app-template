import type { AppSession } from '@opencals/app-bridge-next';
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@opencals/ui';

/** Who opened the app, from the verified session token. */
export function SessionCard({ session }: { session: AppSession }) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Session</CardTitle>
				<CardDescription>Who opened the app, verified on the server.</CardDescription>
			</CardHeader>
			<CardContent>
				<dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
					<dt className="text-muted-foreground">Store</dt>
					<dd className="font-mono break-all">{session.storeId}</dd>
					<dt className="text-muted-foreground">Member</dt>
					<dd className="font-mono break-all">{session.userId}</dd>
					<dt className="text-muted-foreground">Access</dt>
					<dd>
						<Badge variant="secondary">{session.level}</Badge>
					</dd>
				</dl>
			</CardContent>
		</Card>
	);
}
