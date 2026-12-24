import { describe, it, expect, afterAll, afterEach, beforeAll, vi } from 'vitest';
import { fixture, cleanup, waitForUpdate } from '../../../test-utils.js';
import { loadTokens } from '../../../test-tokens.js';
import './message-list-marker.js';
import type { NLDDMessageListMarker } from './message-list-marker.js';

function daysAgo(days: number): string {
	const date = new Date();
	date.setDate(date.getDate() - days);
	const pad = (value: number) => String(value).padStart(2, '0');
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

describe('nldd-message-list-marker', () => {
	let el: NLDDMessageListMarker;
	let unloadTokens: () => void;

	beforeAll(() => {
		unloadTokens = loadTokens();
	});

	afterAll(() => unloadTokens());

	afterEach(() => {
		if (el) cleanup(el);
	});

	const make = async (attributes: string) => {
		el = await fixture<NLDDMessageListMarker>(`<nldd-message-list-marker lang="nl" ${attributes}></nldd-message-list-marker>`);
		await waitForUpdate(el);
		return el.shadowRoot!;
	};
	const text = () => el.shadowRoot!.querySelector('.message-list-marker__text')!.textContent!.trim();

	it('renders without errors', async () => {
		const shadow = await make('');
		expect(shadow).not.toBeNull();
	});

	describe('moment', () => {
		it('says Vandaag and Gisteren for a date alone', async () => {
			await make(`datetime="${daysAgo(0)}"`);
			expect(text()).toBe('Vandaag');
			el.datetime = daysAgo(1);
			await waitForUpdate(el);
			expect(text()).toBe('Gisteren');
		});

		it('moves on from Vandaag to Gisteren at midnight, also after a move', async () => {
			vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
			try {
				vi.setSystemTime(new Date(2026, 11, 10, 23, 59, 58));
				el = await fixture<NLDDMessageListMarker>('<nldd-message-list-marker lang="nl" datetime="2026-12-10"></nldd-message-list-marker>');
				expect(text()).toBe('Vandaag');
				// Moved in the DOM: the timer comes back.
				const parent = el.parentElement!;
				el.remove();
				parent.append(el);
				await el.updateComplete;
				vi.advanceTimersByTime(3000);
				await el.updateComplete;
				expect(text()).toBe('Gisteren');
				vi.advanceTimersByTime(24 * 60 * 60 * 1000);
				await el.updateComplete;
				expect(text()).toBe('10 december');
			} finally {
				vi.useRealTimers();
			}
		});

		it('sets no timer for a day further back', async () => {
			vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
			try {
				vi.setSystemTime(new Date(2026, 11, 10, 12));
				el = await fixture<NLDDMessageListMarker>('<nldd-message-list-marker lang="nl" datetime="2026-12-01"></nldd-message-list-marker>');
				expect(vi.getTimerCount()).toBe(0);
				el.remove();
				expect(vi.getTimerCount()).toBe(0);
			} finally {
				vi.useRealTimers();
			}
		});

		it('adds the time for a date and time', async () => {
			await make(`datetime="${daysAgo(0)}T14:32"`);
			expect(text()).toBe('Vandaag 14:32');
			el.datetime = `${daysAgo(1)}T09:10`;
			await waitForUpdate(el);
			expect(text()).toBe('Gisteren 09:10');
			const year = new Date().getFullYear();
			el.datetime = `${year - 1}-03-05T16:02`;
			await waitForUpdate(el);
			expect(text()).toBe(`5 maart ${year - 1} om 16:02`);
			// As many backends write it, with a space, and without a line.
			el.datetime = `${daysAgo(0)} 14:32`;
			await waitForUpdate(el);
			expect(text()).toBe('Vandaag 14:32');
			expect(el.shadowRoot!.querySelector('.message-list-marker__line')).toBeNull();
		});

		it('writes an older day as a date, in the language of the page, with the year when it is not this one', async () => {
			const year = new Date().getFullYear();
			await make(`datetime="${year - 1}-03-05"`);
			expect(text()).toBe(`5 maart ${year - 1}`);
			el.setAttribute('lang', 'en-US');
			el.datetime = `${year - 1}-03-06`;
			await waitForUpdate(el);
			expect(text()).toBe(`March 6, ${year - 1}`);
		});

		it('writes the date in Dutch when lang is no language tag, or empty, instead of throwing', async () => {
			const year = new Date().getFullYear();
			for (const lang of ['nl_NL', '']) {
				await make(`datetime="${year - 1}-03-05T14:32"`);
				el.setAttribute('lang', lang);
				el.datetime = `${year - 1}-03-05T14:33`;
				await waitForUpdate(el);
				expect(text()).toBe(`5 maart ${year - 1} om 14:33`);
				cleanup(el);
			}
		});

		it('says a day with spaces around it as that day, with its line', async () => {
			await make(`datetime=" ${daysAgo(0)} "`);
			expect(text()).toBe('Vandaag');
			expect(el.shadowRoot!.querySelector('.message-list-marker__line')).not.toBeNull();
		});

		it('says nothing, without lines, for a month, a year, a day that does not exist or what it cannot read', async () => {
			for (const value of ['2026-12', '2026', '2026-02-31', '2026-13-01', 'garbage']) {
				await make(`datetime="${value}"`);
				expect([text(), el.shadowRoot!.querySelector('.message-list-marker__line')], value).toEqual(['', null]);
				cleanup(el);
			}
		});

		it('is no heading with heading-level when it says nothing', async () => {
			const shadow = await make('datetime="garbage" heading-level="2"');
			expect(shadow.querySelector('h2')).toBeNull();
		});

		it('takes a Date as its moment, as a framework can set one', async () => {
			await make('');
			(el as unknown as { datetime: unknown }).datetime = new Date();
			await el.updateComplete;
			expect(text()).toMatch(/^Vandaag \d{2}:\d{2}$/);
			(el as unknown as { datetime: unknown }).datetime = new Date('garbage');
			await el.updateComplete;
			expect(text()).toBe('');
		});

		it('takes a Date at midnight where you are as that day, as a framework sets a day', async () => {
			await make('');
			const today = new Date();
			(el as unknown as { datetime: unknown }).datetime = new Date(today.getFullYear(), today.getMonth(), today.getDate());
			await el.updateComplete;
			expect(text()).toBe('Vandaag');
		});

		it('shows the time of a Date at midnight on a system marker', async () => {
			await make('variant="system" text="Noor Bakker is toegevoegd"');
			(el as unknown as { datetime: unknown }).datetime = new Date(2026, 11, 10, 0, 0);
			await el.updateComplete;
			expect(el.shadowRoot!.querySelector('time')?.textContent!.trim()).toBe('00:00');
		});

		it('takes a date alone as that day where you are', async () => {
			await make(`datetime="${daysAgo(0)}"`);
			expect(text()).toBe('Vandaag');
		});

		it('says its text instead', async () => {
			await make(`datetime="${daysAgo(0)}" text="Maandag"`);
			expect(text()).toBe('Maandag');
		});

		it('is a heading with heading-level, between two lines', async () => {
			const shadow = await make(`datetime="${daysAgo(0)}" heading-level="2"`);
			expect(shadow.querySelector('h2')!.textContent!.trim()).toBe('Vandaag');
			expect(shadow.querySelectorAll('.message-list-marker__line')).toHaveLength(2);
		});

		it('stands centered without a line with a time, as it comes more often, and stays a heading', async () => {
			const shadow = await make(`datetime="${daysAgo(0)}T14:32" heading-level="2"`);
			expect(shadow.querySelector('h2')!.textContent!.trim()).toBe('Vandaag 14:32');
			expect(shadow.querySelector('.message-list-marker__line')).toBeNull();
			const text = shadow.querySelector('h2')!.getBoundingClientRect();
			const box = el.getBoundingClientRect();
			expect(Math.abs((text.left - box.left) - (box.right - text.right))).toBeLessThan(1);
		});
	});

	describe('new', () => {
		it('says Nieuw, in the accent color', async () => {
			await make('variant="new" heading-level="3"');
			expect(el.shadowRoot!.querySelector('h3')!.textContent!.trim()).toBe('Nieuw');
			const color = (selector: string, property: 'color' | 'backgroundColor') => getComputedStyle(el.shadowRoot!.querySelector(selector)!)[property];
			const line = color('.message-list-marker__line', 'backgroundColor');
			expect(color('.message-list-marker__text', 'color')).toBe(line);
			el.variant = 'moment';
			await waitForUpdate(el);
			expect(color('.message-list-marker__line', 'backgroundColor')).not.toBe(line);
		});
	});

	describe('system', () => {
		it('says its text with its time after it, without a line, and is no heading', async () => {
			const shadow = await make(`variant="system" text="Noor Bakker is toegevoegd" datetime="${daysAgo(0)}T09:10" heading-level="2"`);
			expect(text()).toBe('Noor Bakker is toegevoegd');
			expect(shadow.querySelector('time')!.textContent).toBe('09:10');
			expect(shadow.querySelector('h2, .message-list-marker__line')).toBeNull();
			expect(shadow.querySelector('p')!.textContent!.replace(/\s+/g, ' ').trim()).toBe('Noor Bakker is toegevoegd 09:10');
			el.datetime = `${daysAgo(0)} 09:12`;
			await waitForUpdate(el);
			expect(shadow.querySelector('time')!.textContent).toBe('09:12');
		});

		it('takes null and undefined as no moment, also for a day', async () => {
			for (const datetime of [null, undefined]) {
				await make('datetime="2026-12-10"');
				(el as unknown as { datetime: unknown }).datetime = datetime;
				await el.updateComplete;
				expect(text()).toBe('');
				cleanup(el);
				await make('variant="system" text="Noor Bakker is toegevoegd"');
				(el as unknown as { datetime: unknown }).datetime = datetime;
				el.text = 'Bram is weg';
				await el.updateComplete;
				expect(text()).toBe('Bram is weg');
				cleanup(el);
			}
		});

		it('shows no time for a date alone, also a month, a year or one with spaces', async () => {
			for (const day of [daysAgo(0), daysAgo(0).slice(0, 7), daysAgo(0).slice(0, 4), ` ${daysAgo(0)} `]) {
				const shadow = await make(`variant="system" text="Het gesprek is gesloten" datetime="${day}"`);
				expect(shadow.querySelector('time'), day).toBeNull();
				cleanup(el);
			}
		});
	});
});
