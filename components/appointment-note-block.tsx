'use client';

import { useToast } from '@opencals/app-bridge/react';
import { ExtensionBlock, useOpencalsAction } from '@opencals/app-bridge-next/react';
import { Button, Label, Textarea } from '@opencals/ui';
import { useTranslations } from '@opencals/next-intl/runtime';
import { useId, useState, useTransition, type FormEvent } from 'react';
import { saveAppointmentNote } from '../actions/appointment-notes';
import { NOTE_MAX_LENGTH } from '../lib/notes/note-limits';

/** What a call that rejects counts as: no fresh session could come (outside the dashboard), or the network failed. */
const UNREACHABLE = { ok: false, error: 'unreachable' } as const;

/**
 * The appointment's note, as a block on the dashboard's appointment page: the note with an Edit button, or the edit
 * form. Without a note the block is hidden, and the dashboard shows only its heading and a hint to add one from More
 * actions.
 */
export function AppointmentNoteBlock({ initialText }: { initialText: string }) {
	const t = useTranslations('extensions');
	const failures = {
		invalid_input: t('failures.invalid_input', 'Write a note of 1 to {max} characters.', { max: NOTE_MAX_LENGTH }),
		unauthorized: t('failures.unauthorized', 'Your session ended. Reload the page.'),
		unreachable: t('failures.unreachable', 'The app couldn’t reach its server. Try again in a moment.'),
	};
	const save = useOpencalsAction(saveAppointmentNote);
	const toast = useToast();
	const [savedText, setSavedText] = useState(initialText);
	const [text, setText] = useState(initialText);
	const [editing, setEditing] = useState(false);
	const [saving, startSaving] = useTransition();
	const fieldId = useId();

	const onSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		startSaving(async () => {
			const result = await save({ text }).catch(() => UNREACHABLE);

			if (!result.ok) {
				toast(failures[result.error], 'error');
				return;
			}

			setText(result.text);
			setSavedText(result.text);
			setEditing(false);
			toast(t('saved', 'Note saved'), 'success');
		});
	};

	const onCancel = () => {
		setText(savedText);
		setEditing(false);
	};

	if (!editing) {
		return (
			<ExtensionBlock
				hidden={savedText === ''}
				summary={t('emptySummary', 'No note yet: add one from More actions')}
				className="space-y-2"
			>
				<p className="text-sm whitespace-pre-wrap">{savedText}</p>
				<Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
					{t('edit', 'Edit')}
				</Button>
			</ExtensionBlock>
		);
	}

	return (
		<ExtensionBlock>
			<form onSubmit={onSubmit} className="space-y-2">
				<Label htmlFor={fieldId}>{t('label', 'Note')}</Label>
				<Textarea
					id={fieldId}
					name="note"
					rows={3}
					maxLength={NOTE_MAX_LENGTH}
					value={text}
					onChange={(event) => setText(event.target.value)}
				/>
				<div className="flex justify-end gap-2">
					<Button type="button" variant="outline" size="sm" disabled={saving} onClick={onCancel}>
						{t('cancel', 'Cancel')}
					</Button>
					<Button type="submit" size="sm" disabled={saving}>
						{saving ? t('saving', 'Saving…') : t('save', 'Save')}
					</Button>
				</div>
			</form>
		</ExtensionBlock>
	);
}
