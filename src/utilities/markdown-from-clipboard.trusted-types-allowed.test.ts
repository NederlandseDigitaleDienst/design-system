import { it, expect } from 'vitest';
import { clipboardMarkdown } from './markdown-from-clipboard.js';

// A page of its own: a policy, once there, stays for the page.
it('reads the HTML through its policy on a page that requires Trusted Types', () => {
	const meta = document.createElement('meta');
	meta.httpEquiv = 'Content-Security-Policy';
	meta.content = "require-trusted-types-for 'script'; trusted-types nldd-design-system lit-html";
	document.head.append(meta);
	expect(clipboardMarkdown('<p>Zie <b>dit</b></p>')).toBe('Zie **dit**');
});
