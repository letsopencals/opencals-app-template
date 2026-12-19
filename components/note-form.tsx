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
} as const;

/** Edits the member's note: saves it, or clears it after the dashboard's confirm dialog. */
export function NoteForm({ initialText }: { initialText: string }) {
	const save = useOpencalsAction(saveNote);
	const clear = useOpencalsAction(clearNote);
	const toast = useToast();
	const confirm = useConfirm();
	const [text, setText] = useState(initialText);
	const [pending, startTransition] = useTransition();
	const fieldId = useId();
	const countId = useId();

	const onSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		startTransition(async () => {
			const result = await save({ text });

			if (!result.ok) {
				toast(FAILURES[result.error], 'error');
				return;
			}

			setText(result.text);
			toast('Note saved', 'success');
		});
	};

	const onClear = () => {
		startTransition(async () => {
			const confirmed = await confirm({
				title: 'Clear your note?',
				message: 'The note is deleted for good.',
				confirmLabel: 'Clear note',
				destructive: true,
			});

			if (!confirmed) {
				return;
			}

			const result = await clear();

			if (!result.ok) {
				toast(FAILURES[result.error], 'error');
				return;
			}

			setText('');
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
					<Button type="button" variant="outline" disabled={pending || text === ''} onClick={onClear}>
						Clear
					</Button>
					<Button type="submit" disabled={pending}>
						Save note
					</Button>
				</CardFooter>
			</form>
		</Card>
	);
}
