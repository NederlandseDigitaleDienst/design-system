import { describe, it, expect, afterEach, vi } from 'vitest';
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { LiveRegionController, SAID_FOR_MS } from './live-region.js';

const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));

describe('LiveRegionController', () => {
	const region = document.createElement('div');
	const controllers: ReactiveController[] = [];
	const host = { addController: (controller: ReactiveController) => controllers.push(controller) } as unknown as ReactiveControllerHost;

	afterEach(() => {
		controllers.splice(0).forEach((controller) => (controller as LiveRegionController).cancel());
		region.textContent = '';
	});

	it('empties the region and fills it two frames later, also with the same text', async () => {
		const live = new LiveRegionController(host, () => region);
		region.textContent = 'Nog 1 teken';
		live.say('Nog 1 teken');
		expect(region.textContent).toBe('');
		await frame();
		await frame();
		expect(region.textContent).toBe('Nog 1 teken');
	});

	it('makes the same text new each time it is said again, for VoiceOver', async () => {
		const live = new LiveRegionController(host, () => region);
		const said: string[] = [];
		for (const text of ['Opnieuw', 'Opnieuw', 'Opnieuw', 'Anders']) {
			live.say(text);
			await frame();
			await frame();
			said.push(region.textContent!);
		}
		expect(said).toEqual(['Opnieuw', 'Opnieuw\u00a0', 'Opnieuw', 'Anders']);
	});

	it('empties a transient text once it was said, so the page does not read it again', async () => {
		const live = new LiveRegionController(host, () => region, { transient: true });
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		try {
			live.say('Foto.jpg toegevoegd');
			await frame();
			await frame();
			expect(region.textContent).toBe('Foto.jpg toegevoegd');
			vi.advanceTimersByTime(SAID_FOR_MS - 1);
			expect(region.textContent).toBe('Foto.jpg toegevoegd');
			vi.advanceTimersByTime(1);
			expect(region.textContent).toBe('');
		} finally {
			vi.useRealTimers();
		}
	});

	it('keeps a text that is not transient, a state someone may read later', async () => {
		const live = new LiveRegionController(host, () => region);
		vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
		try {
			live.say('Verbinding verbroken');
			await frame();
			await frame();
			vi.advanceTimersByTime(SAID_FOR_MS * 2);
			expect(region.textContent).toBe('Verbinding verbroken');
		} finally {
			vi.useRealTimers();
		}
	});

	it('says only the last of two texts said right after another', async () => {
		const live = new LiveRegionController(host, () => region);
		live.say('Nog 2 tekens');
		live.say('Nog 1 teken');
		await frame();
		await frame();
		await frame();
		expect(region.textContent).toBe('Nog 1 teken');
	});

	it('shows a text at once, and drops one that was waiting', async () => {
		const live = new LiveRegionController(host, () => region);
		live.say('Nog 1 teken');
		live.show('Gesloten');
		expect(region.textContent).toBe('Gesloten');
		await frame();
		await frame();
		await frame();
		expect(region.textContent).toBe('Gesloten');
	});

	// The region lives in the shadow root of the host and moves with it: written
	// at once, as `show` puts it, a screen reader would not say the text.
	it('still says a text that waits when the host moves meanwhile', async () => {
		const live = new LiveRegionController(host, () => region);
		live.say('Nog 1 teken');
		live.hostDisconnected();
		expect(region.textContent).toBe('');
		await frame();
		await frame();
		expect(region.textContent).toBe('Nog 1 teken');
	});

	it('writes a text that waits in the detached region of a host that goes for good', async () => {
		const detached = document.createElement('div');
		const live = new LiveRegionController(host, () => detached);
		live.say('Nog 1 teken');
		live.hostDisconnected();
		await frame();
		await frame();
		expect(detached.textContent).toBe('Nog 1 teken');
	});
});
