import { describe, it, expect, afterEach } from 'vitest';
import { fixture, cleanup } from '../test-utils.js';
import { findAutofocusTarget } from './focus-autofocus.js';
import { deepActiveElement } from './focus-deep-active-element.js';
import '../components/layout/sheet/sheet.js';
import '../components/layout/window/window.js';
import '../components/layout/popover/popover.js';
import '../components/status-and-feedback/modal-dialog/modal-dialog.js';

describe('findAutofocusTarget', () => {
	let el: HTMLElement;

	afterEach(() => cleanup(el));

	it('finds the first element with autofocus', async () => {
		el = await fixture('<div><button>a</button><button id="b" autofocus>b</button><button autofocus>c</button></div>');
		expect(findAutofocusTarget(el)?.id).toBe('b');
	});

	it('passes over one in a closed popover', async () => {
		el = await fixture('<div><div popover><button autofocus>a</button></div><button id="b" autofocus>b</button></div>');
		expect(findAutofocusTarget(el)?.id).toBe('b');
	});

	it('returns null when the only one is hidden', async () => {
		el = await fixture('<div><button autofocus hidden>a</button><button>b</button></div>');
		expect(findAutofocusTarget(el)).toBeNull();
	});

	it('finds one that comes in through a slot, itself or deeper', async () => {
		for (const markup of ['<button id="a" autofocus>a</button>', '<span><button id="a" autofocus>a</button></span>']) {
			el = await fixture(`<div>${markup}</div>`);
			const root = el.attachShadow({ mode: 'open' });
			root.innerHTML = '<section><slot></slot><button id="later" autofocus>b</button></section>';
			expect(findAutofocusTarget(root.querySelector('section')!)?.id).toBe('a');
			cleanup(el);
		}
	});
});

describe('a target that is defined after the overlay opened', () => {
	type Overlay = HTMLElement & { show(): void; hide(): void; showPopover(): void; anchorElement: Element };
	let wrapper: HTMLElement;
	let count = 0;

	afterEach(() => cleanup(wrapper));

	const settle = (): Promise<void> => new Promise((resolve) => { setTimeout(resolve, 50); });

	/** Opens the overlay with a field in it that nobody has defined yet. */
	async function openWithLateField(tag: string): Promise<{ overlay: Overlay; define: () => Promise<void> }> {
		const late = `test-late-field-${count++}`;
		wrapper = await fixture(`<div><button id="opener">Open</button><${tag} accessible-label="Test"><button id="other">Sluit</button><${late} autofocus></${late}></${tag}></div>`);
		const overlay = wrapper.querySelector<Overlay>(tag)!;
		const opener = wrapper.querySelector<HTMLElement>('#opener')!;
		opener.focus();
		if (tag === 'nldd-popover') {
			overlay.anchorElement = opener;
			overlay.showPopover();
		} else overlay.show();
		await settle();
		return {
			overlay,
			// Renders after it is defined, as a Lit component does.
			define: async () => {
				customElements.define(late, class extends HTMLElement {
					updateComplete = Promise.resolve().then(() => {
						this.attachShadow({ mode: 'open' }).innerHTML = '<input id="field">';
					});
					override focus(): void {
						this.shadowRoot?.querySelector('input')?.focus();
					}
				});
				await settle();
			},
		};
	}

	it('gets focus when it is put in an nldd-modal-dialog that opens in the same tick', async () => {
		wrapper = await fixture('<div><nldd-modal-dialog text="Naam"></nldd-modal-dialog></div>');
		const dialog = wrapper.querySelector<Overlay>('nldd-modal-dialog')!;
		await settle();
		dialog.innerHTML = '<input id="field" autofocus>';
		dialog.show();
		await settle();
		expect(deepActiveElement()?.id).toBe('field');
	});

	for (const tag of ['nldd-sheet', 'nldd-window', 'nldd-modal-dialog', 'nldd-popover']) {
		it(`gets focus in ${tag}, which holds it until then`, async () => {
			const { overlay, define } = await openWithLateField(tag);
			const waiting = deepActiveElement();
			expect(waiting === overlay || waiting?.getRootNode() === overlay.shadowRoot).toBe(true);
			await define();
			expect(deepActiveElement()?.id).toBe('field');
		});

		it(`leaves focus alone in ${tag} once the user moved it`, async () => {
			const { define } = await openWithLateField(tag);
			wrapper.querySelector<HTMLElement>('#other')!.focus();
			await define();
			expect(deepActiveElement()?.id).toBe('other');
		});

		it(`leaves focus alone once ${tag} has closed`, async () => {
			const { overlay, define } = await openWithLateField(tag);
			overlay.hide();
			await expect.poll(() => deepActiveElement()?.id).toBe('opener');
			await define();
			expect(deepActiveElement()?.id).toBe('opener');
		});
	}
});
