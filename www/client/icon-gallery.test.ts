import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import '../../src/assets/styles/theme-base.css';
import '../../src/components/layout/page-sections/sidebar-section/sidebar-section.js';
import { loadStory, mount } from './stories.js';

const FILE = 'src/components/content/icon/icon-gallery.stories.ts';

/** The details of an icon, and the address that opens them. */
describe('the icon gallery', () => {
	const own = location.href;
	let section: HTMLElement;

	const open = async (query: string): Promise<void> => {
		history.replaceState(null, '', query);
		const story = await loadStory(FILE, 'Galerij');
		mount(story.render({}), section);
	};
	const sheet = () => section.querySelector('nldd-sheet')!;
	const title = () => sheet().querySelector('nldd-top-title-bar')?.text;
	const icon = () => new URLSearchParams(location.search).get('icoon');

	beforeEach(() => {
		section = document.createElement('nldd-sidebar-section');
		document.body.append(section);
	});

	afterEach(() => {
		section.remove();
		history.replaceState(null, '', own);
	});

	it('opens the icon of the address, also by an alias', async () => {
		await open('?icoon=search');
		await expect.poll(() => sheet().open).toBe(true);
		expect(title()).toBe('magnifier');
		expect(sheet().querySelector('nldd-code-viewer')!.textContent).toContain('<nldd-icon icon="');
	});

	it('opens nothing without an icon, or for one that does not exist', async () => {
		await open('?icoon=bestaat-niet');
		await new Promise((resolve) => setTimeout(resolve, 100));
		expect(sheet().open).toBe(false);
	});

	it('opens on a click, and keeps the address in step', async () => {
		await open('?');
		const card = section.querySelector<HTMLElement>('[data-icon="magnifier"] nldd-card')!;
		card.shadowRoot!.querySelector('button')!.click();
		await expect.poll(() => sheet().open).toBe(true);
		expect(title()).toBe('magnifier');
		expect(icon()).toBe('magnifier');
		sheet().hide();
		await expect.poll(icon).toBeNull();
	});
});
