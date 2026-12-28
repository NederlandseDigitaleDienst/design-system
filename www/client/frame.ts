/**
 * One story on a page of its own, with nothing of the site around it.
 *
 * This is where an example runs when it needs the whole window: an
 * nldd-app-view, a page with a navigation bar, an overlay. It loads the
 * stylesheets the way an application does, so the example behaves here as it
 * does for a consumer. A stage shows this page in a frame, and "Open in nieuw
 * tabblad" on a stage opens it in a tab.
 *
 * The address is `/voorbeeld/?file=<story file>&story=<export>`.
 */

import './autoload.js';
import { loadStory, mapArgs, mount, sourceOf, type LoadedStory } from './stories.js';
import { withContext, type StoryContext } from './runtime.js';
import { keepInPlace, loadFailure } from './stage.js';
import { chosenTheme, onThemeChosenElsewhere, showTheme } from './theme.js';

const params = new URLSearchParams(location.search);
const file = params.get('file') ?? '';
const name = params.get('story') ?? '';
const root = document.createElement('div');
root.className = 'site-frame__root';
document.body.append(root);

const scheme = params.get('scheme');
if (scheme) document.documentElement.dataset.scheme = scheme;

const overrides = new Map<string, { tag: string; value: string | boolean }>();
let story: LoadedStory | undefined;
// Where the story renders: the root, or the section of the page it stands on.
let target: HTMLElement = root;
let args: Record<string, unknown> = {};

function tell(message: Record<string, unknown>): void {
	if (parent !== window) parent.postMessage({ site: 'stage', ...message }, location.origin);
}

function applyOverrides(container: ParentNode): void {
	for (const [attribute, { tag, value }] of overrides) {
		const target = container.querySelector(tag);
		if (!target) continue;
		if (typeof value === 'boolean') target.toggleAttribute(attribute, value);
		else if (value === '') target.removeAttribute(attribute);
		else target.setAttribute(attribute, value);
	}
}

// A section of a page. A form section is a part of a form, not of a page.
const SECTION = /^nldd-(hero|(?!form-)[a-z-]+-section)$/;

/**
 * Opened in a tab of its own, an example stands in a page, as it does in an
 * app: what it lacks of a shell, a page and a section goes around it. The shell
 * paints the surface and takes the margin off the body. In a stage's frame the
 * stage paints the surface, and a shell, at least as tall as the window, would
 * keep the frame from ever getting shorter.
 */
function placeOnPage(current: LoadedStory): void {
	if (parent !== window) return;
	const scratch = document.createElement('div');
	const silent: StoryContext = { args, updateArgs: () => {} };
	mount(withContext(silent, () => current.render(mapArgs(args, current.argTypes))), scratch);
	const names = [...scratch.querySelectorAll('*')].map((element) => element.localName);
	if (names.includes('nldd-shell')) return;
	const shell = document.createElement('nldd-shell');
	if (params.get('surface') === 'tinted') shell.setAttribute('background', 'tinted');
	target = shell;
	if (!names.includes('nldd-page')) {
		target = target.appendChild(document.createElement('nldd-page'));
		if (!names.some((name) => SECTION.test(name))) target = target.appendChild(document.createElement('nldd-simple-section'));
	}
	// A shell fills what it stands in, and a split view gives it no height of its own.
	root.style.height = '100dvh';
	root.append(shell);
}

function draw(): void {
	if (!story) return;
	const current = story;
	const context: StoryContext = {
		args,
		updateArgs: (changes) => {
			args = { ...args, ...changes };
			draw();
		},
	};
	mount(withContext(context, () => current.render(mapArgs(args, current.argTypes))), target);
	applyOverrides(target);

	if (current.parameters.docs?.source?.code) return;
	const scratch = document.createElement('div');
	const silent: StoryContext = { args, updateArgs: () => {} };
	const render = current.parameters.docs?.source?.render ?? current.render;
	mount(withContext(silent, () => render(mapArgs(args, current.argTypes))), scratch);
	applyOverrides(scratch);
	tell({ type: 'source', code: sourceOf(scratch) });
}

addEventListener('message', (event) => {
	if (event.source !== parent || event.data?.site !== 'stage') return;
	const message = event.data;
	if (message.type === 'scheme') document.documentElement.dataset.scheme = message.scheme;
	if (message.type === 'args') {
		args = message.args;
		draw();
	}
	if (message.type === 'attribute') {
		overrides.set(message.name, { tag: message.tag, value: message.value });
		draw();
	}
});

try {
	story = await loadStory(file, name);
	args = { ...story.args };
	// A story that shows one theme says which; lintblauw is the absence of one.
	// Any other story follows the theme chosen for the site.
	const own = story.globals.nlddTheme;
	showTheme(own ?? chosenTheme());
	if (!own) onThemeChosenElsewhere(showTheme);
	if (story.parameters.layout !== 'fullscreen') root.classList.add('site-frame__root--padded');
	placeOnPage(story);
	keepInPlace(root);
	draw();
	// What the stage changed before this page was there went nowhere: it sends it again.
	tell({ type: 'ready' });
	// Without a height of its own the frame is as tall as what is in it.
	const docs = story.parameters.docs?.story;
	if (docs?.height === undefined && docs?.iframeHeight === undefined) {
		new ResizeObserver(() => tell({ type: 'height', height: root.offsetHeight })).observe(root);
	}
} catch (error) {
	root.replaceChildren(loadFailure(error));
}
