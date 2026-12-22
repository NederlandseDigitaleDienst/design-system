/**
 * Nederlandse Digitale Dienst Keyboard Shortcut Component (Lit + TypeScript)
 *
 * Shows a key combination (such as Cmd+K or Ctrl+Shift+P) in one combined
 * container with a semantic <kbd> element per key.
 *
 * On touch-only devices (no hover-capable input) the shortcut is hidden by
 * default, because it cannot be invoked there. Use the `always-visible`
 * attribute when the shortcut is purely informative and should stay visible.
 *
 * For cross-platform shortcuts you can set `mac-keys`, `windows-keys` and
 * `linux-keys`. The component picks the right one from the detected OS, with
 * `keys` as the fallback for unknown platforms.
 *
 * On macOS the modifiers show as their symbols, in the order of a macOS menu:
 * `Cmd+Shift+Z` becomes ⇧⌘Z. Write them as Cmd (or Command, Meta), Option (or
 * Alt, Opt), Shift and Ctrl (or Control), or as the symbols. So do the other
 * keys a macOS menu writes as a symbol: Enter (or Return) ↩, Tab ⇥, Escape (or
 * Esc) ⎋, Backspace ⌫, Delete ⌦ and the arrows (ArrowUp or Up) ↑ ↓ ← →. Those
 * are the names of `event.key`: Backspace is the key a Mac calls Delete, and
 * Delete the one it calls Forward Delete. A screen reader reads the name
 * (Command, Return, Delete), not the symbol.
 *
 * @element nldd-keyboard-shortcut
 * @keywords kbd, hotkey, sneltoets
 * @attr {string} appearance - 'keycap' (default) shows each key as a keycap with a fill and a
 *   highlight edge, side by side without a '+'. 'text' shows the keys as plain text: lighter,
 *   for inline use such as in a menu item. As text the keys are joined by '+' (Ctrl+K), except
 *   on macOS.
 * @attr {string} color - 'neutral' (default) uses the component colors of its own. 'content'
 *   lets the keys and separators follow the content color of the context, with a
 *   translucent contrast fill and highlight edge. Useful on a filled surface color or a
 *   highlighted row.
 * @attr {'sm'|'md'|'inherit'} size - Size: 'sm' | 'md' | 'inherit' (default: 'md'). 'inherit' takes the
 *   font-size from the container; with keycaps they then scale along in em.
 * @attr {string} keys - Keys separated by '+' (e.g. 'Cmd+K' or 'Ctrl+Shift+P').
 *   End with '++' for a literal '+' key: 'Ctrl++' becomes 'Ctrl' + '+' ('Ctrl+++'
 *   works too). For more complex cases, such as a combo with several '+' keys,
 *   use the default slot with your own <kbd> elements instead of the keys attribute.
 * @attr {string} mac-keys - Optional override for macOS (iPhone/iPad/iPod included).
 * @attr {string} windows-keys - Optional override for Windows.
 * @attr {string} linux-keys - Optional override for Linux/ChromeOS.
 * @attr {boolean} always-visible - Show on touch-only devices too, where shortcuts cannot be invoked.
 * @attr {'mac'|'windows'|'linux'|'other'} debug-os - Development aid: overrides the OS
 *   detection for this instance, so you can show several platform variants side by side in
 *   documentation. Not meant for production use; leave it empty (default) so
 *   the real OS detection applies.
 *
 * @slot - Optional custom <kbd> elements. Ignored when keys is set.
 */

import { LitElement } from 'lit';
import { property } from 'lit/decorators.js';
import { customElement } from '../../../utilities/custom-element.js';
import { reflectNonDefault } from '../../../utilities/reflect-non-default.js';
import { keyboardShortcutStyles } from './keyboard-shortcut.styles.js';
import { template } from './keyboard-shortcut.template.js';
import { detectOS, type OS } from '../../../utilities/os.js';
import { resolveKeys, displayKeys, type DisplayKey } from '../../../utilities/shortcut.js';

type Size = 'sm' | 'md' | 'inherit';
type Color = 'neutral' | 'content';
type Appearance = 'keycap' | 'text';

@customElement('nldd-keyboard-shortcut')
export class NLDDKeyboardShortcut extends LitElement {
	static override styles = keyboardShortcutStyles;

	/**
	 * 'keycap' (default) renders each key as a keycap with a fill and highlight
	 * border. 'text' renders the keys as plain text: lighter, for inline use
	 * such as inside a menu item.
	 */
	@property({ reflect: true, converter: reflectNonDefault<Appearance>('keycap') })
	appearance: Appearance = 'keycap';

	/**
	 * 'neutral' (default) uses the component's own palette. 'content' makes the
	 * keys and separators adopt the content color of the context, with a
	 * translucent contrast fill and highlight border, useful on filled surfaces or
	 * highlighted rows.
	 */
	@property({ reflect: true, converter: reflectNonDefault<Color>('neutral') })
	color: Color = 'neutral';

	@property({ reflect: true, converter: reflectNonDefault<Size>('md') })
	size: Size = 'md';

	@property({ reflect: true, converter: reflectNonDefault<string>('') })
	keys = '';

	@property({ reflect: true, attribute: 'mac-keys', converter: reflectNonDefault<string>('') })
	macKeys = '';

	@property({ reflect: true, attribute: 'windows-keys', converter: reflectNonDefault<string>('') })
	windowsKeys = '';

	@property({ reflect: true, attribute: 'linux-keys', converter: reflectNonDefault<string>('') })
	linuxKeys = '';

	@property({ type: Boolean, reflect: true, attribute: 'always-visible' })
	alwaysVisible = false;

	/**
	 * @internal Development only.
	 *
	 * Per-instance OS override that bypasses `detectOS()`. Same pattern as
	 * `debug-safe-triangle` on `nldd-menu`: useful in stories or
	 * documentation comparisons where you need different instances on the
	 * page to render as different operating systems. Don't ship this in
	 * production markup. Production should rely on real OS detection.
	 */
	@property({ type: String, attribute: 'debug-os' })
	debugOS: OS | '' = '';

	/** @internal Resolved OS: the debug override when set, else detection. */
	get _resolvedOS(): OS {
		return this.debugOS || detectOS();
	}

	get _resolvedKeys(): string {
		return resolveKeys(this, this._resolvedOS);
	}

	get _displayKeys(): DisplayKey[] {
		return displayKeys(this._resolvedKeys, this._resolvedOS);
	}

	override render() {
		return template(this);
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'nldd-keyboard-shortcut': NLDDKeyboardShortcut;
	}
}
