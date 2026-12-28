/** What a button adds to the form data when it is the one that was pressed. */
export interface SubmitterData {
	name: string;
	value: string;
}

/**
 * Submits a form for a button, with validation and a cancelable `submit` event.
 *
 * With a `name`, the button's name and value go along, as they do for a native
 * `<button type="submit" name="…" value="…">`. The browser only takes them from
 * a real submit button that belongs to the form: ours stands in a shadow root
 * and the host is no submit button, so `requestSubmit()` refuses both. A real,
 * hidden button therefore stands in the form for the length of this call, and
 * is `event.submitter` in it. The browser collects the data and runs every
 * `submit` handler before `requestSubmit()` returns, so it can go right after.
 *
 * Without a `name` there is nothing to send and `event.submitter` stays null.
 */
export function submitForm(form: HTMLFormElement, { name, value }: SubmitterData): void {
	if (!name) {
		form.requestSubmit();
		return;
	}
	const submitter = document.createElement('button');
	submitter.type = 'submit';
	submitter.hidden = true;
	submitter.name = name;
	submitter.value = value;
	form.append(submitter);
	try {
		form.requestSubmit(submitter);
	} finally {
		submitter.remove();
	}
}
