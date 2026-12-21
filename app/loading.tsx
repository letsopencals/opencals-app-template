import { Skeleton } from '@opencals/ui';

export default function Loading() {
	return (
		<main className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
			<div role="status" className="space-y-4">
				<span className="sr-only">Loading…</span>
				<Skeleton className="h-32 w-full rounded-lg" />
				<Skeleton className="h-32 w-full rounded-lg" />
			</div>
		</main>
	);
}
