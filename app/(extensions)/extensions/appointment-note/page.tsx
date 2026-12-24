import { OpencalsOpenInApp } from '@opencals/app-bridge-next/react';
import { getTranslations } from '@opencals/next-intl/server';
import { AppointmentNoteBlock } from '../../../../components/appointment-note-block';
import { readAppointmentNote } from '../../../../lib/notes/note-store';
import { opencals } from '../../../../opencals.server';

/** The block on the appointment page: declared with target `appointment.details.block` and this path. */
export default async function AppointmentNotePage() {
	const auth = await opencals.authenticate.extension('appointment.details.block');

	if (!auth.ok) {
		const t = await getTranslations('extensions');

		return (
			<OpencalsOpenInApp reason={auth.reason} label={t('openInApp', 'Open in app')}>
				{t('unavailable', 'The note can’t be shown here right now.')}
			</OpencalsOpenInApp>
		);
	}

	const note = await readAppointmentNote(auth.session.storeId, auth.extension.selected.id);

	return <AppointmentNoteBlock initialText={note} />;
}
