'use client';

import { Alert, AlertDescription, AlertTitle, Button } from '@opencals/ui';
import './globals.css';

/**
 * Shown when the root layout itself throws, which `app/error.tsx` can't catch: most often a setting the layout reads
 * is missing, such as `OPENCALS_DASHBOARD_URL`. It replaces the layout, so it renders its own document, without the
 * dashboard provider or its theme. The error's message stays in the server logs.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
	return (
		<html lang="en">
			<body>
				<title>Something went wrong</title>
				<main className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
					<Alert variant="destructive">
						<AlertTitle>Something went wrong</AlertTitle>
						<AlertDescription>
							The app couldn’t start. If you run it, check the server logs for a setting that’s missing.
						</AlertDescription>
					</Alert>
					<Button variant="outline" onClick={retry}>
						Try again
					</Button>
				</main>
			</body>
		</html>
	);
}
