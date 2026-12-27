import { describe, it, expect, afterEach } from 'vitest';
import { fixture, cleanup } from '../test-utils.js';
import { findAutofocusTarget } from './focus-autofocus.js';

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
