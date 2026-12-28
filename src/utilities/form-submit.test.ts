import { describe, it, expect, afterEach } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../test-utils.js';
import '../components/actions/button/button.js';
import '../components/actions/icon-button/icon-button.js';
import '../components/actions/split-button/split-button.js';
import '../components/actions/menu/menu.js';
import '../components/forms/form/form.js';
import type { NLDDMenuItem } from '../components/actions/menu/menu-item.js';

/** What the server would get, read while the event is handled. */
function sentBy(form: HTMLFormElement): string[] {
	const sent: string[] = [];
	form.addEventListener('submit', (event) => {
		event.preventDefault();
		sent.push(new URLSearchParams(new FormData(form, event.submitter) as unknown as Record<string, string>).toString());
	});
	return sent;
}

const press: Record<string, (el: Element) => void> = {
	'nldd-button': (el) => el.shadowRoot!.querySelector('button')!.click(),
	'nldd-icon-button': (el) => el.shadowRoot!.querySelector('button')!.click(),
	'nldd-split-button': (el) => el.shadowRoot!.querySelector('nldd-button')!.shadowRoot!.querySelector('button')!.click(),
	'nldd-menu-item': (el) => (el as NLDDMenuItem).select(),
};

describe('the button that submits a form is part of what is sent', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	for (const tag of Object.keys(press)) {
		it(`sends the name and value of the ${tag} that was pressed, and no other`, async () => {
			el = await fixture(`
				<form>
					<input type="hidden" name="code" value="abc">
					<${tag} type="submit" name="besluit" value="akkoord" text="Keur goed" icon="check-mark" accessible-label="Keur goed"></${tag}>
					<${tag} type="submit" name="besluit" value="afgewezen" text="Wijs af" icon="dismiss" accessible-label="Wijs af"></${tag}>
				</form>
			`);
			await waitForUpdate(el);
			const sent = sentBy(el as HTMLFormElement);
			const [first, second] = el.querySelectorAll(tag);
			press[tag](second);
			press[tag](first);
			expect(sent).toEqual(['code=abc&besluit=afgewezen', 'code=abc&besluit=akkoord']);
			expect(el.querySelector('button')).toBeNull();
		});

		it(`sends nothing extra for a ${tag} without a name`, async () => {
			el = await fixture(`<form><input name="code" value="abc"><${tag} type="submit" value="x" text="Verstuur" icon="check-mark" accessible-label="Verstuur"></${tag}></form>`);
			await waitForUpdate(el);
			let submitter: HTMLElement | null | undefined;
			el.addEventListener('submit', (event) => { submitter = (event as SubmitEvent).submitter; });
			const sent = sentBy(el as HTMLFormElement);
			press[tag](el.querySelector(tag)!);
			expect(sent).toEqual(['code=abc']);
			expect(submitter).toBeNull();
		});
	}

	it('sends a name without a value, as the browser does', async () => {
		el = await fixture('<form><nldd-button type="submit" name="concept" text="Bewaar als concept"></nldd-button></form>');
		await waitForUpdate(el);
		const sent = sentBy(el as HTMLFormElement);
		press['nldd-button'](el.querySelector('nldd-button')!);
		expect(sent).toEqual(['concept=']);
	});

	it('reaches the form of an nldd-form from outside it', async () => {
		el = await fixture(`
			<div>
				<nldd-form id="aanvraag"><input name="code" value="abc"></nldd-form>
				<nldd-button type="submit" form="aanvraag" name="besluit" value="akkoord" text="Keur goed"></nldd-button>
			</div>
		`);
		await waitForUpdate(el);
		const form = el.querySelector('form')!;
		const sent = sentBy(form);
		press['nldd-button'](el.querySelector('nldd-button')!);
		await waitForUpdate(el);
		expect(sent).toEqual(['code=abc&besluit=akkoord']);
		expect(form.querySelector('button')).toBeNull();
	});

	it('leaves nothing behind when validation stops the submit', async () => {
		el = await fixture('<form><input name="code" required><nldd-button type="submit" name="besluit" value="akkoord" text="Keur goed"></nldd-button></form>');
		await waitForUpdate(el);
		const sent = sentBy(el as HTMLFormElement);
		press['nldd-button'](el.querySelector('nldd-button')!);
		expect(sent).toEqual([]);
		expect(el.querySelector('button')).toBeNull();
	});

	it('sends the name and value in a real request', async () => {
		el = await fixture(`
			<div>
				<iframe name="antwoord"></iframe>
				<form action="about:blank" target="antwoord">
					<input name="code" value="abc">
					<nldd-button type="submit" name="besluit" value="akkoord" text="Keur goed"></nldd-button>
				</form>
			</div>
		`);
		await waitForUpdate(el);
		let data: string[][] = [];
		el.querySelector('form')!.addEventListener('formdata', (event) => {
			data = Array.from(event.formData.entries()) as string[][];
		});
		press['nldd-button'](el.querySelector('nldd-button')!);
		expect(data).toEqual([['code', 'abc'], ['besluit', 'akkoord']]);
	});
});
