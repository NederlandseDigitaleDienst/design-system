import { describe, it, expect, afterEach } from 'vitest';
import '../../src/assets/styles/theme-base.css';
import { loadStory, mapArgs, mount, sourceOf, storyFiles, storyNames } from './stories.js';
import { withContext, type StoryContext } from './runtime.js';

/**
 * Every story in the repository goes through the same reader the site uses.
 * A story that throws, or renders nothing, fails here instead of showing an
 * empty stage on a page nobody happened to open.
 */
describe('stories', () => {
	let container: HTMLElement | undefined;

	afterEach(() => {
		container?.remove();
		container = undefined;
	});

	const files = storyFiles();
	// A pattern page without an example of its own, such as the overview above
	// a group, has a stories file only for its title and its place in the list.
	const withoutStories = new Set(['src/patterns/form/form.stories.ts']);

	it('finds the story files', () => {
		expect(files.length).toBeGreaterThan(100);
	});

	for (const file of files) {
		it(`renders every story in ${file}`, async () => {
			const names = await storyNames(file);
			if (withoutStories.has(file)) expect(names).toEqual([]);
			else expect(names.length).toBeGreaterThan(0);
			for (const name of names) {
				const story = await loadStory(file, name);
				container = document.createElement('div');
				document.body.append(container);
				const context: StoryContext = { args: story.args, updateArgs: () => {} };
				mount(withContext(context, () => story.render(mapArgs(story.args, story.argTypes))), container);
				expect(container.childNodes.length, `${name} renders nothing`).toBeGreaterThan(0);
				// The controls show a description as text, with only its backticks as
				// code: an entity or a tag in it shows as written (`&lt;p&gt;`).
				for (const [arg, argType] of Object.entries(story.argTypes ?? {})) {
					expect((argType.description ?? '').replace(/`[^`]*`/g, ''), `the description of ${arg} in ${name}: write code in backticks, not as HTML`).not.toMatch(/&[a-z]+;|<\/?[a-z][^>]*>/i);
				}
				// Let the components finish their first update while they are still
				// on the page; an overlay that opens itself cannot do so once removed.
				await new Promise((done) => setTimeout(done, 0));
				container.remove();
				container = undefined;
			}
		});
	}

	it('writes the markup of an example the way a reader would type it', () => {
		const scratch = document.createElement('div');
		scratch.innerHTML = '<nldd-button appearance="primary" text="Bewaar" disabled></nldd-button><p> Hallo </p>';
		expect(sourceOf(scratch)).toBe(
			'<nldd-button\n\tappearance="primary"\n\ttext="Bewaar"\n\tdisabled\n></nldd-button>\n<p>Hallo</p>',
		);
	});

	it('escapes text and attributes, so the markup it shows can be pasted', () => {
		const scratch = document.createElement('div');
		scratch.innerHTML = '<p title="A &amp; B">&lt;geen&gt; &amp; meer</p>';
		expect(sourceOf(scratch)).toBe('<p title="A &amp; B">&lt;geen&gt; &amp; meer</p>');
	});

	it('keeps the white space in a pre, where it is the content', () => {
		const scratch = document.createElement('div');
		scratch.innerHTML = '<nldd-rich-text><pre><code>if (a) {\n  b();\n}</code></pre></nldd-rich-text>';
		expect(sourceOf(scratch)).toBe('<nldd-rich-text>\n\t<pre><code>if (a) {\n  b();\n}</code></pre>\n</nldd-rich-text>');
	});
});
