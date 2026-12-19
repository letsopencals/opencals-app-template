import { OpencalsSessionRefresh } from '@opencals/app-bridge-next/react';
import { AppNavMenu } from '../../components/app-nav-menu';
import { NoteForm } from '../../components/note-form';
import { NotesTitleBar } from '../../components/notes-title-bar';
import { readNote } from '../../lib/notes/note-store';
import { opencals } from '../../opencals.server';

export default async function NotesPage() {
	const auth = await opencals.authenticate.optional();

	if (!auth) {
		return <OpencalsSessionRefresh />;
	}

	const note = await readNote(auth.session);

	return (
		<main className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
			<AppNavMenu />
			<NotesTitleBar />
			<NoteForm initialText={note} />
		</main>
	);
}
