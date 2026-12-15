import { describe, it, expect, afterEach } from 'vitest';
import { fixture, cleanup } from '../../../test-utils.ts';
import './message.ts';

/** Its own file: the parts must not be defined by another test first. */
describe('nldd-message, what it loads', () => {
	let el: HTMLElement;

	afterEach(() => {
		if (el) cleanup(el);
	});

	it('loads the menu and the reactions only once it has them', async () => {
		el = await fixture('<nldd-message author="Anouk de Vries"><p>Hallo</p></nldd-message>');
		const parts = ['nldd-menu', 'nldd-popover', 'nldd-toggle-button', 'nldd-list', 'nldd-top-title-bar', 'nldd-button'];
		expect(parts.filter((tag) => customElements.get(tag))).toEqual([]);
		el.setAttribute('actions', 'react copy');
		await Promise.all(parts.map((tag) => customElements.whenDefined(tag)));
		expect(parts.filter((tag) => !customElements.get(tag))).toEqual([]);
	});

	it('loads the avatar with initials for a plain message', async () => {
		el = await fixture('<nldd-message variant="plain" author="Anouk de Vries"><p>Hallo</p></nldd-message>');
		await customElements.whenDefined('nldd-avatar');
		expect(el.shadowRoot!.querySelector('nldd-avatar')!.shadowRoot).not.toBeNull();
	});
});
