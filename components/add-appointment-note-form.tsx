'use client';

import { useToast } from '@opencals/app-bridge/react';
import { useExtension, useOpencalsAction } from '@opencals/app-bridge-next/react';
import { Button, Label, Textarea } from '@opencals/ui';
import { useTranslations } from '@opencals/next-intl/runtime';
import { useId, useState, useTransition, type FormEvent } from 'react';
import { addAppointmentNote } from '../actions/appointment-notes';
import { NOTE_MAX_LENGTH } from '../lib/notes/note-limits';

/** What a call that rejects counts as: no fresh session could come (outside the dashboard), or the network failed. */
const UNREACHABLE = { ok: false, error: 'unreachable' } as const;

/**
 * The "Add note" action's dialog: saves the appointment's note, then closes the dialog with `refresh`, so the
 * dashboard reloads the page and the note block on it shows the new note.
 */
export function AddAppointmentNoteForm({ initialText }: { initialText: string }) {
	const t = useTranslations('extensions');
	const failures = {
		invalid_input: t('failures.invalid_input', 'Write a note of 1 to {max} characters.', { max: NOTE_MAX_LENGTH }),
		unauthorized: t('failures.unauthorized', 'Your session ended. Reload the page.'),
		unreachable: t('failures.unreachable', 'The app couldn’t reach its server. Try again in a moment.'),
	};
	const add = useOpencalsAction(addAppointmentNote);
	const extension = useExtension();
	const toast = useToast();
	const [text, setText] = useState(initialText);
	const [saving, startSaving] = useTransition();
	const fieldId = useId();

	const onSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		startSaving(async () => {
			const result = await add({ text }).catch(() => UNREACHABLE);

			if (!result.ok) {
				toast(failures[result.error], 'error');
				return;
			}

			toast(t('saved', 'Note saved'), 'success');
			extension?.close({ refresh: true });
		});
	};

	return (
		<form onSubmit={onSubmit} className="space-y-3 p-4">
			<Label htmlFor={fieldId}>{t('label', 'Note')}</Label>
			<Textarea
				id={fieldId}
				name="note"
				rows={5}
				maxLength={NOTE_MAX_LENGTH}
				value={text}
				onChange={(event) => setText(event.target.value)}
			/>
			<div className="flex justify-end gap-2">
				<Button type="button" variant="outline" disabled={saving} onClick={() => extension?.close()}>
					{t('cancel', 'Cancel')}
				</Button>
				<Button type="submit" disabled={saving}>
					{saving ? t('saving', 'Saving…') : t('save', 'Save')}
				</Button>
			</div>
		</form>
	);
}
