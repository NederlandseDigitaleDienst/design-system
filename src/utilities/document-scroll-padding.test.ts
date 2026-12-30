import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { setDocumentScrollPadding } from './document-scroll-padding.js';

describe('setDocumentScrollPadding', () => {
	const hosts = [document.createElement('div'), document.createElement('div')];
	let content: HTMLElement;

	const padding = () => {
		const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(document.documentElement);
		return [scrollPaddingTop, scrollPaddingBottom];
	};
	const press = (key: string) => window.dispatchEvent(new KeyboardEvent('keydown', { key }));
	const follow = (hash: string) => {
		const link = document.createElement('a');
		link.href = hash;
		link.addEventListener('click', (e) => e.preventDefault());
		content.append(link);
		link.click();
	};

	beforeEach(() => {
		content = document.createElement('div');
		content.style.height = '3000px';
		document.body.append(content);
	});

	afterEach(() => {
		hosts.forEach((host) => setDocumentScrollPadding(host, { top: 0, bottom: 0 }));
		content.remove();
		window.scrollTo(0, 0);
	});

	it('is there from the press of Tab until the focus has moved', async () => {
		setDocumentScrollPadding(hosts[0], { top: 40, bottom: 20 });
		expect(padding()).toEqual(['auto', 'auto']);
		press('Tab');
		expect(padding()).toEqual(['40px', '20px']);
		await new Promise((resolve) => setTimeout(resolve, 20));
		expect(padding()).toEqual(['auto', 'auto']);
	});

	it('takes the largest of every host, and lets go of one that leaves', () => {
		setDocumentScrollPadding(hosts[0], { top: 40, bottom: 20 });
		setDocumentScrollPadding(hosts[1], { top: 10, bottom: 60 });
		const sheets = document.adoptedStyleSheets.length;
		press('Tab');
		expect(padding()).toEqual(['40px', '60px']);
		setDocumentScrollPadding(hosts[1], { top: 0, bottom: 0 });
		expect(padding()).toEqual(['40px', '20px']);
		setDocumentScrollPadding(hosts[0], { top: 0, bottom: 0 });
		expect(padding()).toEqual(['auto', 'auto']);
		expect(document.adoptedStyleSheets).toHaveLength(sheets);
	});

	it('is there after a click on a link to a place in the page, until the page has scrolled', async () => {
		setDocumentScrollPadding(hosts[0], { top: 40, bottom: 20 });
		follow('/elders#plek');
		expect(padding()).toEqual(['auto', 'auto']);
		follow('#plek');
		expect(padding()).toEqual(['40px', '20px']);
		const scrolled = new Promise((resolve) => window.addEventListener('scrollend', resolve, { once: true }));
		window.scrollTo(0, 500);
		await scrolled;
		expect(padding()).toEqual(['auto', 'auto']);
	});

	it('goes away by itself when a link does not scroll the page', () => {
		vi.useFakeTimers();
		try {
			setDocumentScrollPadding(hosts[0], { top: 40, bottom: 20 });
			follow('#plek');
			vi.advanceTimersByTime(900);
			expect(padding()).toEqual(['40px', '20px']);
			vi.advanceTimersByTime(200);
			expect(padding()).toEqual(['auto', 'auto']);
		} finally {
			vi.useRealTimers();
		}
	});

	it('stays away from a page that comes in after the load, under an address with a hash', () => {
		const { href } = location;
		history.replaceState(history.state, '', '#/aanvragen');
		try {
			setDocumentScrollPadding(hosts[0], { top: 40, bottom: 20 });
			expect(padding()).toEqual(['auto', 'auto']);
		} finally {
			history.replaceState(history.state, '', href);
		}
	});

	it('goes away on the next key or press when a link leads nowhere', () => {
		setDocumentScrollPadding(hosts[0], { top: 40, bottom: 20 });
		follow('#bestaat-niet');
		press('a');
		expect(padding()).toEqual(['auto', 'auto']);
		follow('#bestaat-niet');
		window.dispatchEvent(new PointerEvent('pointerdown'));
		expect(padding()).toEqual(['auto', 'auto']);
	});
});
