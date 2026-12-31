import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, fixture, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import type { NLDDAvatar } from './avatar.js';
import type { NLDDBadge } from '../../status-and-feedback/badge/badge.js';
import '../../status-and-feedback/badge/badge.js';
import '../avatar-group/avatar-group.js';
import './avatar.js';

const ONLINE = '<nldd-badge slot="badge" color="success" accessible-label="Online"></nldd-badge>';

describe('nldd-avatar – badge', () => {
	let el: HTMLElement;
	let removeTokens: () => void;

	beforeAll(() => { removeTokens = loadTokens(); });
	afterAll(() => removeTokens());
	afterEach(() => cleanup(el));

	const mount = async (attrs: string, badge = ONLINE): Promise<NLDDAvatar> => {
		const avatar = await fixture<NLDDAvatar>(`<nldd-avatar ${attrs}>${badge}</nldd-avatar>`);
		el = avatar;
		await waitForUpdate(avatar);
		await waitForUpdate(avatar);
		return avatar;
	};
	const badgeOf = (avatar: Element): NLDDBadge => avatar.querySelector('nldd-badge')!;

	it('says the badge after the name, in the tooltip too', async () => {
		const avatar = await mount('name="Noor Bakker"');
		expect(avatar.getAttribute('aria-label')).toBe('Noor Bakker, Online');
		expect(avatar.shadowRoot!.querySelector('nldd-tooltip')!.text).toBe('Noor Bakker, Online');
		expect(avatar.shadowRoot!.querySelector('.avatar__badge')!.getAttribute('aria-hidden')).toBe('true');
	});

	it('names the link and the button with it', async () => {
		let avatar = await mount('name="Noor Bakker" href="#noor"');
		expect(avatar.shadowRoot!.querySelector('a')!.getAttribute('aria-label')).toBe('Noor Bakker, Online');
		cleanup(avatar);
		avatar = await mount('name="Noor Bakker" button accessible-label="Profiel openen"');
		expect(avatar.shadowRoot!.querySelector('button')!.getAttribute('aria-label')).toBe('Profiel openen, Online');
	});

	it('says only the badge on a decorative avatar, and nothing when both are', async () => {
		const avatar = await mount('name="Noor Bakker" decorative');
		expect(avatar.getAttribute('role')).toBe('img');
		expect(avatar.getAttribute('aria-label')).toBe('Online');
		expect(avatar.hasAttribute('aria-hidden')).toBe(false);
		badgeOf(avatar).decorative = true;
		await vi.waitFor(() => expect(avatar.getAttribute('aria-hidden')).toBe('true'));
		expect(avatar.hasAttribute('aria-label')).toBe(false);
	});

	it('follows a badge that changes, hides, goes, or moves along with the avatar', async () => {
		const avatar = await mount('name="Noor Bakker"');
		const label = (): string | null => avatar.getAttribute('aria-label');
		badgeOf(avatar).accessibleLabel = 'Offline';
		await vi.waitFor(() => expect(label()).toBe('Noor Bakker, Offline'));
		avatar.parentElement!.append(avatar);
		badgeOf(avatar).accessibleLabel = 'Online';
		await vi.waitFor(() => expect(label()).toBe('Noor Bakker, Online'));
		badgeOf(avatar).hidden = true;
		await vi.waitFor(() => expect(label()).toBe('Noor Bakker'));
		badgeOf(avatar).hidden = false;
		await vi.waitFor(() => expect(label()).toBe('Noor Bakker, Online'));
		badgeOf(avatar).remove();
		await vi.waitFor(() => expect(label()).toBe('Noor Bakker'));
	});

	it.each([
		['size="24"', '<nldd-badge slot="badge" size="sm"></nldd-badge>'],
		['size="40"', ONLINE],
		['size="48" icon-aligned', ONLINE],
		['size="48" variant="organization"', '<nldd-badge slot="badge" number="12"></nldd-badge>'],
		['size="96"', '<nldd-badge slot="badge" number="150"></nldd-badge>'],
	])('stays within the shape (%s)', async (attrs, badge) => {
		const avatar = await mount(attrs, badge);
		const shape = avatar.shadowRoot!.querySelector('.avatar')!.getBoundingClientRect();
		const box = badgeOf(avatar).getBoundingClientRect();
		// Browsers round a box to 1/64 px.
		expect(box.right).toBeLessThanOrEqual(shape.right + 0.05);
		expect(box.bottom).toBeLessThanOrEqual(shape.bottom + 0.05);
	});

	it.each(['person', 'organization'])('puts a dot on a large avatar where the circle has its edge (%s)', async (variant) => {
		const avatar = await mount(`size="96" variant="${variant}"`);
		const shape = avatar.shadowRoot!.querySelector('.avatar')!.getBoundingClientRect();
		const dot = badgeOf(avatar).getBoundingClientRect();
		const inset = 48 * (1 - Math.SQRT1_2);
		expect(dot.left + dot.width / 2).toBeCloseTo(shape.right - inset, 0);
		expect(dot.top + dot.height / 2).toBeCloseTo(shape.bottom - inset, 0);
	});

	it('lets a longer count grow to the left', async () => {
		const avatar = await mount('size="48"', '<nldd-badge slot="badge" number="1"></nldd-badge>');
		const { right, width } = badgeOf(avatar).getBoundingClientRect();
		badgeOf(avatar).number = 1000;
		await waitForUpdate(badgeOf(avatar));
		const long = badgeOf(avatar).getBoundingClientRect();
		expect(long.width).toBeGreaterThan(width);
		expect(long.right).toBeCloseTo(right, 1);
	});

	it('shows in a group on top of the next avatar, and in the list with its text', async () => {
		el = await fixture(`<nldd-avatar-group max="2">
			<nldd-avatar name="Noor Bakker">${ONLINE.replace('<nldd-badge', '<nldd-badge style="pointer-events: auto !important"')}</nldd-avatar>
			<nldd-avatar name="Anke Jacobs"></nldd-avatar>
			<nldd-avatar name="Anna Ismaili" decorative>${ONLINE}</nldd-avatar>
			<nldd-avatar name="Jan Jansen"></nldd-avatar>
		</nldd-avatar-group>`);
		await waitForUpdate(el);
		const dot = badgeOf(el);
		const { left, top, width, height } = dot.getBoundingClientRect();
		expect(document.elementFromPoint(left + width - 2, top + height / 2)).toBe(dot);
		el.shadowRoot!.querySelector<HTMLElement>('nldd-popover')!.showPopover();
		await waitForUpdate(el);
		const row = el.shadowRoot!.querySelector('nldd-list-item')!;
		expect(row.querySelector('p')!.textContent!.trim()).toBe('Anna Ismaili, Online');
		await vi.waitFor(() => expect(row.querySelector('nldd-avatar')!.getAttribute('aria-hidden')).toBe('true'));
	});
});
