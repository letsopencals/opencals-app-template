'use client';

import { useConfirm, useToast } from '@opencals/app-bridge/react';
import { useOpencalsAction } from '@opencals/app-bridge-next/react';
import {
	Button,
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
	Label,
	Textarea,
} from '@opencals/ui';
import { useId, useState, useTransition, type FormEvent } from 'react';
import { clearNote, saveNote } from '../actions/notes';
import { NOTE_MAX_LENGTH } from '../lib/notes/note-limits';

const FAILURES = {
	invalid_input: `Write a note of 1 to ${NOTE_MAX_LENGTH} characters.`,
	unauthorized: 'Your session ended. Open the app again from the dashboard.',
	unreachable: 'The app couldn’t reach its server. Try again in a moment.',
} as const;

/** What a call that rejects counts as: no fresh session could come (outside the dashboard), or the network failed. */
const UNREACHABLE = { ok: false, error: 'unreachable' } as const;

/**
 * Edits the member's note: saves it, or clears the saved note after the dashboard's confirm dialog. A failed or
 * rejected call shows a toast and keeps the page as it was.
 */
export function NoteForm({ initialText }: { initialText: string }) {
	const save = useOpencalsAction(saveNote);
	const clear = useOpencalsAction(clearNote);
	const toast = useToast();
	const confirm = useConfirm();
	const [text, setText] = useState(initialText);
	const [savedText, setSavedText] = useState(initialText);
	const [saving, startSaving] = useTransition();
	const [clearing, startClearing] = useTransition();
	const fieldId = useId();
	const countId = useId();
	const busy = saving || clearing;

	const onSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		startSaving(async () => {
			const result = await save({ text }).catch(() => UNREACHABLE);

			if (!result.ok) {
				toast(FAILURES[result.error], 'error');
				return;
			}

			setText(result.text);
			setSavedText(result.text);
			toast('Note saved', 'success');
		});
	};

	const onClear = async () => {
		const confirmed = await confirm({
			title: 'Clear your note?',
			message: 'The note is deleted for good.',
			confirmLabel: 'Clear note',
			destructive: true,
		});

		if (!confirmed) {
			return;
		}

		startClearing(async () => {
			const result = await clear().catch(() => UNREACHABLE);

			if (!result.ok) {
				toast(FAILURES[result.error], 'error');
				return;
			}

			setText('');
			setSavedText('');
			toast('Note cleared', 'success');
		});
	};

	return (
		<Card>
			<form onSubmit={onSubmit}>
				<CardHeader>
					<CardTitle>Your note</CardTitle>
					<CardDescription>Only you can see it, and only in this store.</CardDescription>
				</CardHeader>
				<CardContent className="space-y-2">
					<Label htmlFor={fieldId}>Note</Label>
					<Textarea
						id={fieldId}
						name="note"
						rows={5}
						maxLength={NOTE_MAX_LENGTH}
						value={text}
						onChange={(event) => setText(event.target.value)}
						aria-describedby={countId}
					/>
					<p id={countId} className="text-muted-foreground text-xs tabular-nums">
						{text.length} / {NOTE_MAX_LENGTH}
					</p>
				</CardContent>
				<CardFooter className="justify-end gap-2">
					<Button type="button" variant="outline" disabled={busy || savedText === ''} onClick={onClear}>
						{clearing ? 'Clearing…' : 'Clear'}
					</Button>
					<Button type="submit" disabled={busy}>
						{saving ? 'Saving…' : 'Save note'}
					</Button>
				</CardFooter>
			</form>
		</Card>
	);
}
