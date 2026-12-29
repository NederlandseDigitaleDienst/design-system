/**
 * The normalized element tree every frontend produces and the engine reads.
 *
 * A template is not a document. Part of what ends up in the DOM is unknown when
 * reading the source: a bound value, a spread, a child component. The tree
 * records that instead of guessing, so a rule can tell "wrong" from "unknown".
 */

/** Marks an attribute whose value only exists at runtime. */
export const BOUND = Symbol('bound');

/** Wrappers that add nothing to the DOM: a frontend reads through them to what they hold. */
export const TRANSPARENT = new Set([
	'Transition',
	'TransitionGroup',
	'KeepAlive',
	'Suspense',
	'transition',
	'transition-group',
	'keep-alive',
	'suspense',
	'Fragment',
	'React.Fragment',
	'ng-container',
]);

/**
 * @typedef {object} TreeNode
 * @property {string} name
 * @property {TreeNode | null} parent
 * @property {TreeNode[]} children
 * @property {Map<string, string | typeof BOUND>} attrs
 * @property {number} offset Position in the source file.
 * @property {number} [endOffset] Last character of the element, when the parser saw its end.
 * @property {boolean} spread Any attribute may be set (`v-bind="o"`, `{...p}`).
 * @property {boolean} opaque Stands for content this file cannot see.
 * @property {boolean} conditional Rendered only some of the time.
 * @property {boolean} repeated Rendered any number of times.
 * @property {boolean} toggled In the DOM, but maybe not visible (`v-show`).
 * @property {boolean} wrapped A framework wrapper standing in for this tag.
 * @property {boolean} templated A template language writes into the tag itself.
 * @property {boolean} [readOnly] No fix may write in it.
 * @property {string} [literal] The quote of the string literal it stands in: a fix may not write that.
 * @property {boolean} text Holds text of its own, not only elements.
 * @property {boolean} [detached] On a root: markup this file builds to place elsewhere, not what it renders itself.
 * @property {StartTag} [startTag] Where the start tag and its attributes stand in the source, as the parser read them.
 */

/**
 * @typedef {object} StartTag
 * @property {number} end The `>` of the start tag.
 * @property {boolean} selfClosing Written as `<x />`.
 * @property {AttributeSpan[]} attributes In the order they are written.
 */

/**
 * One attribute as it is written. `--fix` edits the source through these, so it
 * never has to find an attribute in the text again.
 * @typedef {object} AttributeSpan
 * @property {string} name The attribute it sets (`variant` for `:variant` and `[variant]`), or undefined for a listener or directive.
 * @property {string} prefix The binding around the name: `''`, `:`, `v-bind:`, `x-bind:`, `.`, `?`, `[`, `[(`, `[attr.`.
 * @property {number} start Where the attribute starts, prefix included.
 * @property {number} end Just past the attribute, value included.
 * @property {number} nameStart Where the name starts, past the prefix.
 * @property {number} nameEnd Just past the name.
 * @property {{ start: number, end: number, quote: string } | undefined} value The value, quotes included; `quote` is `"`, `'`, `''` for a bare value, or `{` for an expression.
 * @property {boolean} [templated] A template language wrote into it outside the quotes, so the parser saw less than is there.
 */

/** Vue, Alpine, Lit and Angular write a name with a prefix, JSX and HTML bare. */
const WRITTEN = /^(:|v-bind:|x-bind:|\.|\?|\[attr\.|\[\(?)?([A-Za-z_][\w-]*)((?:\.[a-zA-Z]+)*)(\)?\])?$/;

/** Vue and Alpine take any modifier after the name, `:value.sync`; the others only these. */
const modifiersFit = (prefix = '', modifiers) => !modifiers || /^\.(prop|attr|camel)$/.test(modifiers) || /^(:|v-bind:|x-bind:)$/.test(prefix);

/**
 * The span of an attribute the parser reported from `start` to just before `end`.
 * @returns {AttributeSpan}
 */
export function attributeSpan(source, written, start, end) {
	const match = WRITTEN.exec(written);
	const bracketed = Boolean(match?.[1]?.startsWith('['));
	const valid = match && bracketed === Boolean(match[4]) && modifiersFit(match[1], match[3]);
	const prefix = valid ? (match[1] ?? '') : '';
	const nameStart = start + prefix.length;
	const nameEnd = valid ? nameStart + match[2].length : start + written.length;
	const equals = /^\s*=\s*/.exec(source.slice(start + written.length, end));
	let value;
	if (equals) {
		const at = start + written.length + equals[0].length;
		const first = source[at];
		value = { start: at, end, quote: first === '"' || first === "'" || first === '{' ? first : '' };
	}
	return { name: valid ? match[2] : undefined, prefix, start, end, nameStart, nameEnd, value };
}

/** @returns {TreeNode} */
export function createNode(name, offset = 0) {
	return {
		name,
		parent: null,
		children: [],
		attrs: new Map(),
		offset,
		spread: false,
		opaque: false,
		conditional: false,
		repeated: false,
		toggled: false,
		wrapped: false,
		templated: false,
		text: false,
	};
}

/**
 * The root of one tree. An open root stands for whatever renders this file: a
 * component's parent is in another file, so ancestors and siblings are unknown.
 * Only a full HTML document is closed.
 */
export function createRoot({ closed = false } = {}) {
	const root = createNode('#root');
	root.opaque = !closed;
	return root;
}

export function appendChild(parent, child) {
	child.parent = parent;
	parent.children.push(child);
	return child;
}

/** Calls `visit` for every node below `root`, in document order. */
export function walk(root, visit) {
	for (const child of root.children) {
		visit(child);
		walk(child, visit);
	}
}

/** Stands in the tree for content that cannot be read here, such as `{children}`. */
export function appendUnknown(parent, offset) {
	const node = createNode('#unknown', offset);
	node.opaque = true;
	return appendChild(parent, node);
}

/**
 * Whether a tag is a component this linter has no view into: PascalCase,
 * someone else's custom element, or a framework outlet.
 */
export function isOpaqueTag(name) {
	return (
		/^[A-Z]/.test(name) ||
		name.includes('.') ||
		(name.includes('-') && !name.startsWith('nldd-')) ||
		name === 'component' ||
		name === 'teleport' ||
		name === 'slot' ||
		name === 'ng-content'
	);
}

/** css-select adapter over this tree. Nothing here depends on a DOM. */
export const adapter = {
	isTag: (node) => Boolean(node) && typeof node === 'object',
	getAttributeValue(node, name) {
		const value = node.attrs.get(name);
		return typeof value === 'string' ? value : undefined;
	},
	hasAttrib: (node, name) => typeof node.attrs.get(name) === 'string',
	getChildren: (node) => node.children,
	getName: (node) => node.name,
	getParent: (node) => node.parent,
	getSiblings: (node) => (node.parent ? node.parent.children : [node]),
	getText: () => '',
	removeSubsets: (nodes) => nodes,
	existsOne(test, nodes) {
		return nodes.some((node) => test(node) || adapter.existsOne(test, node.children));
	},
	findAll(test, nodes) {
		const found = [];
		const visit = (list) => {
			for (const node of list) {
				if (test(node)) found.push(node);
				visit(node.children);
			}
		};
		visit(nodes);
		return found;
	},
	findOne(test, nodes) {
		for (const node of nodes) {
			if (test(node)) return node;
			const match = adapter.findOne(test, node.children);
			if (match) return match;
		}
		return null;
	},
};

/** A `color` that takes over what is around it, so it differs from nothing. */
export const TAKES_COLOR_OVER = /^\s*(?:inherit|unset|currentcolor|var\(\s*--context-content-color\s*(?:,[^;]*)?\))\s*(?:!\s*important\s*)?$/i;
