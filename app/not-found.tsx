import { Alert, AlertDescription, AlertTitle } from '@opencals/ui';

export default function NotFound() {
	return (
		<main className="mx-auto max-w-3xl p-4 sm:p-6">
			<Alert>
				<AlertTitle>Page not found</AlertTitle>
				<AlertDescription>This page doesn’t exist. Pick a page from the app’s links in the sidebar.</AlertDescription>
			</Alert>
		</main>
	);
}
