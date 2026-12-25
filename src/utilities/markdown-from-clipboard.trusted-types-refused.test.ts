import { it, expect } from 'vitest';
import { clipboardMarkdown } from './markdown-from-clipboard.js';

// A page of its own: a policy, once there, stays for the page.
it('gives no Markdown, and throws nothing, on a page that does not allow its policy', () => {
	const meta = document.createElement('meta');
	meta.httpEquiv = 'Content-Security-Policy';
	meta.content = "require-trusted-types-for 'script'; trusted-types lit-html";
	document.head.append(meta);
	expect(clipboardMarkdown('<p>Zie <b>dit</b></p>')).toBe(null);
});
