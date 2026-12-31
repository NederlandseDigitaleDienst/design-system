import { describe, it, expect, afterEach, vi } from 'vitest';
import { focusAfterEntrance } from './focus-after-entrance.js';

describe('focusAfterEntrance', () => {
	let dialog: HTMLDialogElement;

	afterEach(() => {
		dialog.remove();
		vi.restoreAllMocks();
	});

	const mount = (touch: boolean, animated = true) => {
		vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: touch } as MediaQueryList);
		dialog = document.createElement('dialog');
		dialog.autofocus = true;
		dialog.innerHTML = `<style>@keyframes test-slide { from { translate: 0 100%; } }</style><input id="target">`;
		if (animated) dialog.style.animation = 'test-slide 10s';
		document.body.append(dialog);
		dialog.showModal();
		return dialog.querySelector<HTMLInputElement>('#target')!;
	};
	const end = () => dialog.dispatchEvent(new AnimationEvent('animationend', { bubbles: true }));

	it('leaves the focus to the caller without touch or without an animation', () => {
		expect(focusAfterEntrance(dialog = document.createElement('dialog'), document.createElement('button'))).toBe(false);
		let target = mount(false);
		expect(focusAfterEntrance(dialog, target)).toBe(false);
		dialog.remove();
		target = mount(true, false);
		expect(focusAfterEntrance(dialog, target)).toBe(false);
	});

	it('holds the focus in a stand-in, and hands it over with what was typed', () => {
		const target = mount(true);
		expect(focusAfterEntrance(dialog, target)).toBe(true);
		const stand = document.activeElement as HTMLInputElement;
		expect(stand).not.toBe(target);
		expect(dialog.contains(stand)).toBe(true);
		stand.value = 'dak';
		const heard = vi.fn();
		target.addEventListener('input', heard);
		// What the stand-in hears itself is nobody else's: the app would see a native event.
		const leaked = vi.fn();
		dialog.addEventListener('input', leaked, { once: true });
		stand.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
		expect(leaked).not.toHaveBeenCalled();
		end();
		expect(document.activeElement).toBe(target);
		expect(target.value).toBe('dak');
		expect(heard).toHaveBeenCalled();
		expect(stand.isConnected).toBe(false);
	});

	it('ignores an animation in the content', () => {
		const target = mount(true);
		focusAfterEntrance(dialog, target);
		target.dispatchEvent(new AnimationEvent('animationend', { bubbles: true }));
		expect(document.activeElement).not.toBe(target);
	});

	it('waits on when the dialog closes and opens again at once, as on a move', async () => {
		const target = mount(true);
		dialog.close();
		dialog.showModal();
		focusAfterEntrance(dialog, target);
		const stand = document.activeElement;
		// The close event comes in a task of its own.
		await new Promise((resolve) => { setTimeout(resolve, 50); });
		expect(document.activeElement).toBe(stand);
		end();
		expect(document.activeElement).toBe(target);
	});

	it('leaves nothing behind when the dialog closes first', async () => {
		const target = mount(true);
		focusAfterEntrance(dialog, target);
		dialog.close();
		await vi.waitFor(() => expect(dialog.querySelectorAll('input')).toHaveLength(1));
		expect(document.activeElement).not.toBe(target);
	});
});
