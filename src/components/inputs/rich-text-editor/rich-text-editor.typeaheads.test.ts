import { describe, it, expect, afterEach, vi } from 'vitest';
import type { EditorView } from '@codemirror/view';
import { acceptCompletion, closeCompletion, completionStatus, moveCompletionSelection, startCompletion } from '@codemirror/autocomplete';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { setTranslations } from '../../../utilities/translations.js';
import './rich-text-editor.js';
import type { Typeahead, TypeaheadCandidate, MentionSource } from './rich-text-editor.js';

/* The typeahead lists a consumer adds next to the @-mention (#200, #204): their
 * trigger, what a choice writes, the avatar or icon on a row, the event, and
 * insertAtCursor(). */

type El = HTMLElement & {
	value: string;
	readonly: boolean;
	updateComplete: Promise<unknown>;
	shadowRoot: ShadowRoot;
	view: EditorView;
	mentionSource?: MentionSource;
	mentionQuery?: string;
	mentionEmptyText?: (query: string) => string | null;
	typeaheads: Typeahead[];
	insertAtCursor(text: string): void;
};

const people: TypeaheadCandidate[] = [
	{ id: '1', text: 'Anouk', supportingText: 'Beleid', avatar: {} },
	{ id: '2', text: 'Antoine', supportingText: 'Data', avatar: { variant: 'organization' } },
];
const channels: TypeaheadCandidate[] = [
	{ id: 'algemeen', text: 'algemeen', icon: 'tag' },
	{ id: 'alles', text: 'alles', icon: 'tag' },
];
const emoji: TypeaheadCandidate[] = [{ id: 'smile', text: 'smile:', symbol: '😄' }];

function byLabel(items: TypeaheadCandidate[]): (query: string) => TypeaheadCandidate[] {
	return (query) => items.filter((item) => item.text.toLowerCase().startsWith(query.toLowerCase()));
}

async function make(value: string, typeaheads: Typeahead[], mentionSource?: MentionSource): Promise<El> {
	const el = await fixture<El>('<nldd-rich-text-editor accessible-label="t"></nldd-rich-text-editor>');
	el.value = value;
	el.typeaheads = typeaheads;
	if (mentionSource) el.mentionSource = mentionSource;
	await el.updateComplete;
	await waitForUpdate(el);
	el.view.dispatch({ selection: { anchor: el.view.state.doc.length } });
	return el;
}

/** Opens the list for the query before the caret and waits for its rows, plus
 *  the moment CodeMirror wants a list to be open before it accepts a choice
 *  (its `interactionDelay`, 75ms). */
async function openList(el: El): Promise<HTMLElement[]> {
	startCompletion(el.view);
	for (let i = 0; i < 40; i++) {
		const rows = Array.from(el.shadowRoot.querySelectorAll<HTMLElement>('.cm-tooltip-autocomplete li'));
		if (completionStatus(el.view.state) === 'active' && rows.length) {
			await new Promise((resolve) => setTimeout(resolve, 100));
			return rows;
		}
		await new Promise((resolve) => setTimeout(resolve, 25));
	}
	throw new Error('the typeahead list did not open');
}

function labels(rows: HTMLElement[]): string[] {
	return rows.map((row) => row.querySelector('.cm-completionLabel')?.textContent ?? '');
}

describe('nldd-rich-text-editor typeaheads', () => {
	let el: El;
	afterEach(() => cleanup(el));

	it('writes what insert returns, and reports the choice with clean offsets', async () => {
		el = await make('hoi :sm', [{ trigger: ':', source: byLabel(emoji), insert: (c) => c.symbol ?? '' }]);
		let detail: unknown;
		el.addEventListener('typeahead', ((event: CustomEvent) => { detail = event.detail; }) as EventListener);
		const rows = await openList(el);
		// The shortcode as Mattermost and Slack show it, the emoji itself in front.
		expect(labels(rows)).toEqual([':smile:']);
		expect(rows[0].querySelector('.cm-nldd-symbol')?.textContent).toBe('😄');
		expect(rows[0].classList.contains('cm-nldd-row-avatar')).toBe(false);
		acceptCompletion(el.view);
		await waitForUpdate(el);
		expect(el.value).toBe('hoi 😄');
		expect(el.view.state.selection.main.head).toBe(6);
		expect(detail).toEqual({ trigger: ':', candidate: emoji[0], from: 4, to: 6 });
	});

	/* CodeMirror hangs its tooltip in the editor, so an nldd-sheet or an
	 * nldd-modal-dialog around it cut the list off at its edge, and an ancestor
	 * with a transform sent it beside the page. It opens in the top layer now,
	 * like an nldd-menu, where none of that reaches it. */
	it('opens its list in the top layer, out of reach of a container that clips', async () => {
		const wrap = document.createElement('div');
		// Narrower than the test window, so the list has somewhere to stick out to.
		// Its minimum width is a token, and a test document has no theme-base.css,
		// so that comes along here.
		wrap.style.cssText = 'overflow: hidden; width: 300px; padding: 8px; --primitives-area-280: 280px';
		document.body.appendChild(wrap);
		try {
			wrap.innerHTML = '<nldd-rich-text-editor accessible-label="t"></nldd-rich-text-editor>';
			el = wrap.firstElementChild as unknown as El;
			await el.updateComplete;
			await waitForUpdate(el);
			el.value = 'een eindje naar rechts #alg';
			el.typeaheads = [{ trigger: '#', source: byLabel(channels) }];
			await el.updateComplete;
			el.view.dispatch({ selection: { anchor: el.view.state.doc.length } });
			await openList(el);

			const list = el.shadowRoot.querySelector('.cm-tooltip-autocomplete') as HTMLElement;
			const frame = el.shadowRoot.querySelector('.cm-nldd-popups') as HTMLElement;
			expect(frame.contains(list)).toBe(true);
			expect(frame.matches(':popover-open')).toBe(true);
			// Past the edge of the box, and still the topmost thing there: a clipped
			// list would end at that edge, and one behind the page would not answer.
			const room = wrap.getBoundingClientRect();
			const rect = list.getBoundingClientRect();
			expect(rect.right).toBeGreaterThan(room.right);
			expect(document.elementFromPoint(room.right + 8, rect.top + 8)).toBe(el);
			// And off the window's edge by the margin an nldd-menu keeps.
			expect(rect.right).toBeLessThanOrEqual(window.innerWidth - 16);
		} finally {
			wrap.remove();
		}
	});

	it('writes the trigger, the text and a space when there is no insert', async () => {
		el = await make('zie #alg', [{ trigger: '#', source: byLabel(channels) }]);
		await openList(el);
		acceptCompletion(el.view);
		await waitForUpdate(el);
		expect(el.value).toBe('zie #algemeen ');
		// With the closing colon in the text that is the shortcode those systems render.
		el.view.dispatch({ changes: { from: 0, to: el.view.state.doc.length, insert: 'hoi :sm' }, selection: { anchor: 7 } });
		el.typeaheads = [{ trigger: ':', source: byLabel(emoji) }];
		await openList(el);
		acceptCompletion(el.view);
		await waitForUpdate(el);
		expect(el.value).toBe('hoi :smile: ');
	});

	it('leaves the trigger off the rows of a list that asks', async () => {
		el = await make('zie #alg', [{ trigger: '#', source: byLabel(channels) }]);
		expect(labels(await openList(el))).toEqual(['#algemeen']);
		el.typeaheads = [{ trigger: '#', source: byLabel(channels), showTrigger: false }];
		el.view.dispatch({ changes: { from: 0, to: el.view.state.doc.length, insert: 'zie #alg' }, selection: { anchor: 8 } });
		expect(labels(await openList(el))).toEqual(['algemeen']);
	});

	it('puts an avatar or an icon in front of a row, the avatar on a row of two lines', async () => {
		el = await make('#al', [{ trigger: '#', source: byLabel(channels) }], byLabel(people));
		const channelRows = await openList(el);
		const icon = channelRows[0].querySelector('nldd-icon');
		expect(icon?.getAttribute('icon')).toBe('tag');
		// The size of an nldd-menu item's icon.
		expect(icon?.getAttribute('size')).toBe('20');
		expect(channelRows[0].classList.contains('cm-nldd-row-avatar')).toBe(false);
		el.view.dispatch({ changes: { from: 0, to: 3, insert: '@an' }, selection: { anchor: 3 } });
		const personRows = await openList(el);
		const avatars = personRows.map((row) => row.querySelector('nldd-avatar'));
		expect(avatars[0]?.getAttribute('name')).toBe('Anouk');
		expect(avatars[0]?.getAttribute('size')).toBe('32');
		expect(avatars[0]?.hasAttribute('decorative')).toBe(true);
		expect(avatars[1]?.getAttribute('variant')).toBe('organization');
		// A list whose text is a username names the person for the initials.
		closeCompletion(el.view);
		el.mentionSource = undefined;
		el.typeaheads = [{ trigger: '@', source: () => [{ id: 'u1', text: 'anouk.dv', supportingText: 'Anouk de Vries', avatar: { name: 'Anouk de Vries' } }] }];
		const named = await openList(el);
		expect(named[0].querySelector('nldd-avatar')?.getAttribute('name')).toBe('Anouk de Vries');
		expect(labels(named)).toEqual(['@anouk.dv']);
		closeCompletion(el.view);
		el.typeaheads = [{ trigger: '@', source: () => [{ id: 'u1', text: 'anouk.dv', avatar: { initials: 'KvK' } }] }];
		expect((await openList(el))[0].querySelector('nldd-avatar')?.getAttribute('name')).toBe('anouk.dv');
		expect(el.shadowRoot.querySelector('.cm-tooltip-autocomplete nldd-avatar')?.getAttribute('initials')).toBe('KvK');
		expect(personRows[0].classList.contains('cm-nldd-row-avatar')).toBe(true);
		// The label and the detail stack: the detail sits under the label, not beside it.
		const label = personRows[0].querySelector('.cm-completionLabel')!.getBoundingClientRect();
		const detail = personRows[0].querySelector('.cm-completionDetail')!.getBoundingClientRect();
		expect(detail.top).toBeGreaterThanOrEqual(label.bottom - 1);
		expect(Math.abs(detail.left - label.left)).toBeLessThan(1);
	});

	it('merges lists on one trigger, in the order they were given', async () => {
		el = await make('#al', [
			{ trigger: '#', source: byLabel(channels) },
			{ trigger: '#', source: () => [{ id: 'x', text: 'alarm' }] },
		]);
		const rows = await openList(el);
		expect(labels(rows)).toEqual(['#algemeen', '#alles', '#alarm']);
	});

	it('keeps the built-in mention: the token, and the mention event', async () => {
		el = await make('@an', [{ trigger: ':', source: byLabel(emoji) }], byLabel(people));
		let detail: unknown;
		let other = false;
		el.addEventListener('mention', ((event: CustomEvent) => { detail = event.detail; }) as EventListener);
		el.addEventListener('typeahead', () => { other = true; });
		await openList(el);
		moveCompletionSelection(true)(el.view);
		acceptCompletion(el.view);
		await waitForUpdate(el);
		expect(el.value).toBe('[@Antoine](user:2) ');
		expect(detail).toEqual({ id: '2', text: 'Antoine', from: 0, to: '[@Antoine](user:2)'.length });
		expect(other).toBe(false);
	});

	it('a plain @ list of your own writes what you say, next to the built-in one', async () => {
		el = await make('@an', [{ trigger: '@', source: () => [{ id: 'anouk.dv', text: 'Anouk de Vries' }], insert: (c) => `@${c.id} ` }]);
		const rows = await openList(el);
		expect(labels(rows)).toEqual(['@Anouk de Vries']);
		acceptCompletion(el.view);
		await waitForUpdate(el);
		expect(el.value).toBe('@anouk.dv ');
	});

	it('insertAtCursor replaces the selection and leaves the caret after the text', async () => {
		el = await make('een woord', []);
		el.view.dispatch({ selection: { anchor: 4, head: 9 } });
		el.insertAtCursor('zin');
		await waitForUpdate(el);
		expect(el.value).toBe('een zin');
		expect(el.view.state.selection.main.head).toBe(7);
		expect(el.view.hasFocus).toBe(true);
	});

	it('insertAtCursor does nothing on a read-only editor', async () => {
		el = await make('een woord', []);
		el.readonly = true;
		await el.updateComplete;
		el.insertAtCursor('zin');
		await waitForUpdate(el);
		expect(el.value).toBe('een woord');
	});
});

// #262: what may follow a trigger. An accent or the + of :+1: closed the list
// before the source saw it; a list of people decides whether a space may.
describe('nldd-rich-text-editor typeahead queries', () => {
	let el: El;
	afterEach(() => cleanup(el));

	const NAME = '[\\p{L}\\p{M}\\p{N}_.+-]*(?: [\\p{L}\\p{M}\\p{N}_.+-]+)?';
	const team: TypeaheadCandidate[] = [
		{ id: '1', text: 'Sam Jansen' },
		{ id: '2', text: 'Sam de Wit' },
	];

	it('hands a name with an accent to the source whole', async () => {
		const asked: string[] = [];
		el = await make('hoi @józ', [], (query) => { asked.push(query); return [{ id: 'j', text: 'Józef' }]; });
		await openList(el);
		expect(asked[asked.length - 1]).toBe('józ');
	});

	it('searches on a full name with mentionQuery', async () => {
		el = await make('hoi @sam j', [], byLabel(team));
		el.mentionQuery = NAME;
		await el.updateComplete;
		const rows = await openList(el);
		expect(labels(rows)).toEqual(['@Sam Jansen']);
	});

	it('opens an emoji list on :+ without a query of its own', async () => {
		const thumbs: TypeaheadCandidate[] = [{ id: '+1', text: '+1:', symbol: '👍' }];
		el = await make('top :+', [{ trigger: ':', source: byLabel(thumbs) }]);
		const rows = await openList(el);
		expect(labels(rows)).toEqual([':+1:']);
	});
});

// #263: a list without candidates said nothing and closed, so whoever typed @
// could not tell "nobody matches" from "mentions do not work here".
describe('nldd-rich-text-editor typeahead without candidates', () => {
	let el: El;
	afterEach(() => cleanup(el));

	const message = () => el.shadowRoot.querySelector<HTMLElement>('.cm-nldd-typeahead-empty');

	async function waitForMessage(): Promise<HTMLElement> {
		for (let i = 0; i < 40; i++) {
			const found = message();
			if (found) return found;
			await new Promise((resolve) => setTimeout(resolve, 25));
		}
		throw new Error('no message appeared');
	}

	const say = (query: string) => (query ? 'Niemand gevonden' : 'Begin met typen om iemand te vinden');

	const announcer = () => el.shadowRoot.querySelector<HTMLElement>('.cm-nldd-typeahead-status')!;

	it('says why the list is empty, in a status that was there before', async () => {
		el = await make('hoi @xyz', [], () => []);
		el.mentionEmptyText = say;
		// The live region is there, empty, before there is anything to say.
		expect(announcer().getAttribute('role')).toBe('status');
		expect(announcer().textContent).toBe('');
		startCompletion(el.view);
		const shown = await waitForMessage();
		expect(shown.textContent).toBe('Niemand gevonden');
		// The message itself is no live region: it arrives with its text in it.
		expect(shown.hasAttribute('role')).toBe(false);
		expect(announcer().textContent).toBe('Niemand gevonden');
		// In the same top-layer frame as the list, so a dialog around it does not clip it.
		expect(shown.closest('.cm-nldd-popups')?.matches(':popover-open')).toBe(true);
		expect(completionStatus(el.view.state)).not.toBe('active');
	});

	it('asks to start typing when nothing was typed yet', async () => {
		el = await make('hoi @', [], () => []);
		el.mentionEmptyText = say;
		startCompletion(el.view);
		expect((await waitForMessage()).textContent).toBe('Begin met typen om iemand te vinden');
	});

	it('says how many candidates there are, and again when the list gets shorter', async () => {
		el = await make('hoi @a', [], byLabel(people));
		startCompletion(el.view);
		const rows = await openList(el);
		expect(announcer().textContent).toBe(rows.length === 1 ? '1 resultaat' : `${rows.length} resultaten`);
		el.view.dispatch({ changes: { from: 6, insert: 'no' }, selection: { anchor: 8 }, userEvent: 'input.type' });
		for (let i = 0; i < 40 && announcer().textContent === `${rows.length} resultaten`; i++) {
			await new Promise((resolve) => setTimeout(resolve, 25));
		}
		expect(announcer().textContent).toBe('1 resultaat');
	});

	it('gives way to the list once there are candidates', async () => {
		el = await make('hoi @xyz', [], byLabel(people));
		el.mentionEmptyText = say;
		startCompletion(el.view);
		await waitForMessage();
		el.view.dispatch({ changes: { from: 5, to: 8, insert: 'an' }, selection: { anchor: 7 }, userEvent: 'input.type' });
		const rows = await openList(el);
		expect(rows.length).toBeGreaterThan(0);
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(message()).toBeNull();
	});

	it('goes on Escape', async () => {
		el = await make('hoi @xyz', [], () => []);
		el.mentionEmptyText = say;
		startCompletion(el.view);
		await waitForMessage();
		el.view.contentDOM.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(message()).toBeNull();
	});

	it('leaves Escape to what is around the editor while no list shows yet', async () => {
		el = await make('hoi @an', [], () => people);
		const escape = () => {
			const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
			el.view.contentDOM.dispatchEvent(event);
			return event.defaultPrevented;
		};
		startCompletion(el.view);
		expect(completionStatus(el.view.state)).toBe('pending');
		expect(escape()).toBe(false);
		expect(completionStatus(el.view.state)).toBeNull();
		await openList(el);
		expect(escape()).toBe(true);
		expect(completionStatus(el.view.state)).toBeNull();
	});

	it('keeps Escape while the list of the letter before is still there', async () => {
		el = await make('hoi @a', [], byLabel(people));
		await openList(el);
		el.view.dispatch({ changes: { from: 6, insert: 'n' }, selection: { anchor: 7 }, userEvent: 'input.type' });
		expect(completionStatus(el.view.state)).toBe('pending');
		expect(el.shadowRoot.querySelector('.cm-tooltip-autocomplete')).not.toBeNull();
		const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
		el.view.contentDOM.dispatchEvent(event);
		expect(event.defaultPrevented).toBe(true);
		expect(completionStatus(el.view.state)).toBeNull();
	});

	it('says nothing and opens nothing once Escape or a blur came before the answer', async () => {
		for (const [leave, answer] of [['Escape', []], ['blur', []], ['blur', people]] as const) {
			let resolve!: (candidates: TypeaheadCandidate[]) => void;
			el = await make('hoi @x', [], () => new Promise<TypeaheadCandidate[]>((done) => { resolve = done; }));
			el.view.contentDOM.focus();
			startCompletion(el.view);
			await vi.waitFor(() => expect(resolve).toBeDefined());
			if (leave === 'blur') el.view.contentDOM.blur();
			else el.view.contentDOM.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
			await new Promise((done) => setTimeout(done, 20));
			resolve([...answer]);
			await new Promise((done) => setTimeout(done, 150));
			expect(message()).toBeNull();
			expect(el.shadowRoot.querySelector('.cm-tooltip-autocomplete')).toBeNull();
			expect(announcer().textContent).toBe('');
			cleanup(el);
		}
		el = await make('', []);
	});

	it('closes the list as soon as the text goes on past the query', async () => {
		el = await make('hoi @an', [], byLabel(people));
		await openList(el);
		el.view.dispatch({ changes: { from: 7, insert: ' ' }, selection: { anchor: 8 }, userEvent: 'input.type' });
		expect(completionStatus(el.view.state)).toBeNull();
	});

	it('asks again after a source that failed, and after one that never answers', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		const failures = [() => Promise.reject(new Error('weg')), () => new Promise<TypeaheadCandidate[]>(() => {})];
		for (const fail of failures) {
			let calls = 0;
			el = await make('hoi @a', [], (query) => (calls++ ? byLabel(people)(query) : fail()));
			startCompletion(el.view);
			await vi.waitFor(() => expect(calls).toBe(1));
			el.view.dispatch({ changes: { from: 6, insert: 'n' }, selection: { anchor: 7 }, userEvent: 'input.type' });
			await vi.waitFor(() => expect(completionStatus(el.view.state)).toBe('active'));
			cleanup(el);
		}
		vi.restoreAllMocks();
		el = await make('', []);
	});

	it('closes the list when the editor becomes read-only', async () => {
		el = await make('hoi @an', [], byLabel(people));
		await openList(el);
		el.readonly = true;
		await waitForUpdate(el);
		expect(completionStatus(el.view.state)).toBeNull();
	});

	it('works for your own lists too', async () => {
		el = await make('zie #xyz', [{ trigger: '#', source: () => [], emptyText: () => 'Kies eerst een kanaal bij Aan' }]);
		startCompletion(el.view);
		expect((await waitForMessage()).textContent).toBe('Kies eerst een kanaal bij Aan');
	});

	it('says "Niets gevonden" on its own when a list has no text of its own', async () => {
		el = await make('hoi @xyz', [], () => []);
		startCompletion(el.view);
		expect((await waitForMessage()).textContent).toBe('Niets gevonden');
	});

	it('asks to type on its own when nothing was typed yet', async () => {
		el = await make('zie #', [{ trigger: '#', source: () => [] }]);
		startCompletion(el.view);
		expect((await waitForMessage()).textContent).toBe('Typ om te zoeken');
	});

	it('follows setTranslations for its own texts', async () => {
		setTranslations({ 'components.rich-text-editor.typeahead-no-results-text': 'Nothing found' });
		try {
			el = await make('hoi @xyz', [], () => []);
			startCompletion(el.view);
			expect((await waitForMessage()).textContent).toBe('Nothing found');
		} finally {
			setTranslations({});
		}
	});

	it('closes without a word when a list returns null', async () => {
		el = await make('hoi @xyz', [], () => []);
		el.mentionEmptyText = () => null;
		startCompletion(el.view);
		await new Promise((resolve) => setTimeout(resolve, 200));
		expect(message()).toBeNull();
	});
});
