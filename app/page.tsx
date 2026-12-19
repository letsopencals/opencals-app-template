import { OpencalsSessionRefresh } from '@opencals/app-bridge-next/react';
import { AppNavMenu } from '../components/app-nav-menu';
import { HostContextCard } from '../components/host-context-card';
import { NoAccessAlert } from '../components/no-access-alert';
import { OverviewTitleBar } from '../components/overview-title-bar';
import { SessionCard } from '../components/session-card';
import { StoreCard } from '../components/store-card';
import { opencals } from '../opencals.server';

export default async function OverviewPage() {
	const auth = await opencals.authenticate.optional();

	if (!auth) {
		return <OpencalsSessionRefresh />;
	}

	const member = await auth.admin.member();
	const store = member.ok ? (await member.client.store.get()).data : null;

	return (
		<main className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
			<AppNavMenu />
			<OverviewTitleBar />
			{member.ok ? null : <NoAccessAlert noAccess={member} />}
			{store ? <StoreCard store={store} /> : null}
			<SessionCard session={auth.session} />
			<HostContextCard />
		</main>
	);
}
