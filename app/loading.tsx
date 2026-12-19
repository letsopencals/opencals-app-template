import { Skeleton } from '@opencals/ui';

export default function Loading() {
	return (
		<main className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6" aria-busy="true" aria-label="Loading">
			<Skeleton className="h-32 w-full rounded-lg" />
			<Skeleton className="h-32 w-full rounded-lg" />
		</main>
	);
}
