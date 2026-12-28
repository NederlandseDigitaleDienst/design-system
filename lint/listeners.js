/**
 * The functions of an app that do nothing with an event's name but listen to it.
 *
 * A listener in a function of the app's own, such as a hook
 * `useEvent(ref, 'tabchange', show)`, is found by its call. Renaming the event
 * there is only certain when the function passes the name on to
 * `addEventListener` and nowhere else: a function that also sends the name on
 * a bus of the app's own, or logs it, breaks when one end changes. So this
 * reads the definitions in the project, and says per function which argument
 * is the name of an event it only listens to.
 *
 * Read from the text, as the rest of the event check. A function counts only
 * where every use of the parameter is one of three: the first argument of
 * `add`/`removeEventListener`, an entry in the dependencies of a React hook, or
 * a comparison with something that is no name written in the code. Any other use
 * makes the function uncertain, also one that looks harmless: a variable, an
 * object or a template takes the name along, and `type === 'tabchange'` keeps
 * the old one. A name defined more than once counts only where every definition
 * agrees.
 */

const IDENTIFIER = '[A-Za-z_$][\\w$]*';

/** `function useEvent(ref, type, handler) {`, `const useEvent = (ref, type) => {` and `= function (…) {`. */
const DEFINITION = new RegExp(`(?:\\bfunction\\s+(${IDENTIFIER})\\s*(?:<[^>]*>)?\\s*\\(|\\b(?:const|let|var)\\s+(${IDENTIFIER})\\s*(?::[^=]+)?=\\s*(?:async\\s+)?(?:function\\b\\s*)?(?:<[^>]*>)?\\s*\\()`, 'g');

/** What can hold a bracket or a quote that is no code: a string, a template, a comment, and a regex where a value can start. */
const NO_CODE = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|(?<!:)\/\/[^\n]*|\/\*[^]*?\*\/|(?<=(?:[(,=:[!&|?{};>]|\breturn)\s*)\/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\//g;

/** The source with its comments and regexes blanked out: a `}` in one would end a function early, and hide what comes after it. */
const codeOf = (source) => source.replace(NO_CODE, (text) => (text[0] === '/' ? text.replace(/[^\n]/g, ' ') : text));

/** Where the bracket at `open` closes, counting the other brackets and skipping strings. */
function closing(text, open) {
	let depth = 0;
	for (let at = open; at < text.length; at++) {
		const char = text[at];
		if (char === '"' || char === "'" || char === '`') {
			for (at++; at < text.length && text[at] !== char; at++) if (text[at] === '\\') at++;
		} else if ('([{'.includes(char)) depth++;
		else if (')]}'.includes(char) && --depth === 0) return at;
	}
	return -1;
}

/** The pieces of an argument or parameter list, split at the commas of its own level. */
function splitTop(text) {
	const parts = [];
	let depth = 0;
	let start = 0;
	for (let at = 0; at < text.length; at++) {
		const char = text[at];
		if ('([{<'.includes(char)) depth++;
		// The arrow of a function closes nothing: `(done = () => {}, type)`.
		else if (')]}>'.includes(char) && !(char === '>' && text[at - 1] === '=')) depth--;
		else if (char === ',' && depth === 0) {
			parts.push(text.slice(start, at));
			start = at + 1;
		}
	}
	parts.push(text.slice(start));
	return parts.map((part) => part.trim()).filter(Boolean);
}

/** The name a parameter binds, without its type or default: `type: string = 'x'` is `type`. */
const parameterName = (part) => new RegExp(`^(?:\\.\\.\\.)?(${IDENTIFIER})`).exec(part)?.[1];

/** Where a name is the first argument of a listener, with or without a cast in TypeScript. */
const LISTENER_BEFORE = /\b(?:add|remove)EventListener\s*\(\s*$/;
const LISTENER_AFTER = /^\s*(?:as\s+[\w$.\s]+)?[,)]/;

/** What a name is compared with that holds no name of an event written in the code: `null`, or a variable such as `saved.type`. */
const COMPARED = '(?:null|undefined|(?![A-Z])[\\w$]+(?:\\??\\.(?![A-Z])[\\w$]+)*)';
const EDGE_BEFORE = '(?:[(,;{}?:=]|&&|\\|\\||\\breturn)\\s*';
const EDGE_AFTER = '\\s*(?:[),;}?:]|&&|\\|\\|)';
const COMPARISON_BEFORE = new RegExp(`${EDGE_BEFORE}${COMPARED}\\s*[!=]==?\\s*$`);
const COMPARISON_AFTER = new RegExp(`^\\s*[!=]==?\\s*${COMPARED}${EDGE_AFTER}`);

/** React's hooks with a list of dependencies: a name in that list is compared, and goes nowhere. */
const TAKES_DEPENDENCIES = /\b(?:useEffect|useLayoutEffect|useInsertionEffect|useCallback|useMemo|useImperativeHandle)\s*(?:<[^>]*>)?\s*$/;

/** The bracket that is open at this offset, or -1. */
function opening(body, offset) {
	let depth = 0;
	for (let at = offset - 1; at >= 0; at--) {
		if (')]}'.includes(body[at])) depth++;
		else if ('([{'.includes(body[at]) && depth-- === 0) return at;
	}
	return -1;
}

/** Whether the name from `start` to `end` stands in the list of dependencies of a hook: the last argument, and an array. */
function isDependency(body, start, end) {
	if (!/[[,]\s*$/.test(body.slice(0, start)) || !/^\s*[,\]]/.test(body.slice(end))) return false;
	const list = opening(body, start);
	if (body[list] !== '[' || !/,\s*$/.test(body.slice(0, list)) || !/^\s*,?\s*\)/.test(body.slice(closing(body, list) + 1))) return false;
	const call = opening(body, list);
	return body[call] === '(' && TAKES_DEPENDENCIES.test(body.slice(0, call));
}

/** Whether every use of `name` in the body is one that is known to keep it here, and one of them listens. */
function onlyListensWith(body, name) {
	let listens = false;
	for (const match of body.matchAll(new RegExp(`(?<![\\w$.])${name.replace(/\$/g, '\\$')}(?![\\w$])`, 'g'))) {
		const end = match.index + name.length;
		const before = body.slice(0, match.index);
		const after = body.slice(end);
		if (LISTENER_BEFORE.test(before) && LISTENER_AFTER.test(after)) listens = true;
		else if (COMPARISON_BEFORE.test(before) && new RegExp(`^${EDGE_AFTER}`).test(after)) continue;
		else if (new RegExp(`${EDGE_BEFORE}$`).test(before) && COMPARISON_AFTER.test(after)) continue;
		else if (!isDependency(body, match.index, end)) return false;
	}
	return listens;
}

/** Whether the default of a parameter holds the name of another: `(type, label = type)`. */
const inDefault = (list, name) => list.some((part) => new RegExp(`=(?!>).*(?<![\\w$.])${name.replace(/\$/g, '\\$')}(?![\\w$])`, 's').test(part));

/**
 * @param {{ source: string }[]} inputs - the files of the project the scan read
 * @returns {Map<string, number>} per function, the position of the argument that is an event it only listens to
 */
export function listenerFunctions(inputs) {
	const found = new Map();
	for (const { source: written } of inputs) {
		if (!/(?:add|remove)EventListener\(/.test(written)) continue;
		const source = codeOf(written);
		for (const match of source.matchAll(DEFINITION)) {
			const name = match[1] ?? match[2];
			const open = match.index + match[0].length - 1;
			const close = closing(source, open);
			if (close < 0) continue;
			const list = splitTop(source.slice(open + 1, close));
			const parameters = list.map(parameterName);
			const brace = source.slice(close).search(/[{]/);
			const arrow = /^\)\s*(?::[^={]+)?=>\s*[^{\s]/.test(source.slice(close));
			if (brace < 0 || arrow) continue;
			const bodyStart = close + brace;
			const body = source.slice(bodyStart, closing(source, bodyStart) + 1);
			const position = parameters.findIndex((parameter) => parameter && !inDefault(list, parameter) && onlyListensWith(body, parameter));
			const before = found.get(name);
			// A name defined more than once is certain only where each definition says the same.
			found.set(name, before === undefined ? position : before === position ? position : -1);
		}
	}
	return new Map([...found].filter(([, position]) => position >= 0));
}

export { splitTop };
