import { OpencalsOpenInApp } from '@opencals/app-bridge-next/react';
import { getTranslations } from 'next-intl/server';
import { AddAppointmentNoteForm } from '../../../../components/add-appointment-note-form';
import { readAppointmentNote } from '../../../../lib/notes/note-store';
import { opencals } from '../../../../opencals.server';

/** The "Add note" action's dialog: declared with target `appointment.details.action` and this path. */
export default async function AddNotePage() {
	const auth = await opencals.authenticate.extension('appointment.details.action');

	if (!auth.ok) {
		const t = await getTranslations('extensions');

		return (
			<OpencalsOpenInApp reason={auth.reason} label={t('openInApp')}>
				{t('unavailable')}
			</OpencalsOpenInApp>
		);
	}

	const note = await readAppointmentNote(auth.session.storeId, auth.extension.selected.id);

	return <AddAppointmentNoteForm initialText={note} />;
}
