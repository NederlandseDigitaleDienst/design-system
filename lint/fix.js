/**
 * Applies what `--fix` may do without anyone looking. A rule says what changes, in
 * its `fix`; this file knows how that is written in each framework. A fix works on
 * the text of the file, so the rest of it stays exactly as it was. Where an
 * attribute stands comes from the parser (`startTag` on the node, see tree.js):
 * nothing here reads a tag again.
 */

const toCamelCase = (name) => name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());

/** An attribute as the parser read it, under its own name or in camelCase. */
function findAttribute(startTag, name) {
	const names = [name, toCamelCase(name)];
	return startTag?.attributes.find((attribute) => names.includes(attribute.name));
}

function renameEdits(source, startTag, from, to) {
	const found = findAttribute(startTag, from);
	if (!found || findAttribute(startTag, to)) return [];
	const { prefix, name, nameStart, nameEnd } = found;
	const isProperty = prefix === '.' || (prefix.startsWith('[') && prefix !== '[attr.');
	return [{ from: nameStart, to: nameEnd, text: isProperty || name !== from ? toCamelCase(to) : to }];
}

/**
 * `{5}`, `{"5"}` and `` {`5`} ``: braces around one number or one string without an escape or a hole.
 * A number is matched as written, so `{05}` or `{5.0}` finds no value and stays a finding.
 * Only a value the rule names for this attribute is rewritten, so `{"5"}` elsewhere stays as it is.
 */
const BRACED_LITERAL = /^\{\s*(?:(\d+(?:\.\d+)?)|"([^"\\\n]*)"|'([^'\\\n]*)'|`([^`\\$\n]*)`)\s*\}$/;

/** Only a value written out in the markup: a bound one can hold anything. */
function valueEdits(source, startTag, name, values) {
	const found = findAttribute(startTag, name);
	const value = found?.value;
	if (!value || found.prefix) return [];
	if (value.quote === '{') {
		// A literal in braces is as certain as a quoted value, and becomes one: the new value is a string.
		const literal = BRACED_LITERAL.exec(source.slice(value.start, value.end));
		const written = literal?.slice(1).find((group) => group !== undefined);
		return written !== undefined && Object.hasOwn(values, written) ? [{ from: value.start, to: value.end, text: `"${values[written]}"` }] : [];
	}
	const at = value.quote ? value.start + 1 : value.start;
	const end = value.quote ? value.end - 1 : value.end;
	return Object.entries(values).flatMap(([from, to]) =>
		at + from.length === end && source.startsWith(from, at) ? [{ from: at, to: end, text: to }] : [],
	);
}

/** The text of a value written out in the markup, quoted or bare. A value in braces is an expression, and has none. */
function writtenText(source, found) {
	const value = found?.value;
	if (!value || found.prefix || found.templated || value.quote === '{') return undefined;
	return value.quote ? source.slice(value.start + 1, value.end - 1) : source.slice(value.start, value.end);
}

const UNCERTAIN_TEXT = /[&\\\n]|\{\{|\{%|\$\{/;

/** `translations` as JSON in single quotes. */
function translationsAttribute(entries) {
	return `translations='{${entries.map(([key, text]) => `${JSON.stringify(key)}: ${JSON.stringify(text)}`).join(', ')}}'`;
}

/** The keys a `translations` holds, when it is written out as JSON in single quotes. */
function writtenTranslations(source, found) {
	const value = found.value;
	if (!value || found.prefix || found.templated || value.quote !== "'") return undefined;
	const json = source.slice(value.start + 1, value.end - 1);
	if (UNCERTAIN_TEXT.test(json)) return undefined;
	try {
		const parsed = JSON.parse(json);
		if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || Object.values(parsed).some((text) => typeof text !== 'string')) return undefined;
		return Object.entries(parsed);
	} catch {
		return undefined;
	}
}

/**
 * A text attribute that became a translation key: the attribute goes, and its text
 * goes in `translations` under that key, as JSON in single quotes. Not in JSX: React 18
 * writes an object as `[object Object]`, and React 19 sets a string as the property,
 * which the component does not parse. An entity, a backslash, a template hole or a quote
 * that the JSON cannot hold makes it uncertain, and so does a `translations` that is
 * bound or already has the key. One per element per pass: the next pass adds the next key.
 */
function translationEdits(source, finding, translation) {
	const { startTag, jsx } = finding;
	if (jsx) return [];
	return Object.entries(translation).flatMap(([name, key]) => {
		const found = findAttribute(startTag, name);
		const text = writtenText(source, found);
		// An empty text would win over the default in translate() and leave the button blank.
		if (text === undefined || text.trim() === '' || UNCERTAIN_TEXT.test(text) || text.includes("'")) return [];
		const existing = findAttribute(startTag, 'translations');
		if (!existing) return [{ from: found.start, to: found.end, text: translationsAttribute([[key, text]]) }];
		const entries = writtenTranslations(source, existing);
		if (!entries || entries.some(([existingKey]) => existingKey === key)) return [];
		const removal = removeEdits(source, finding, name);
		if (removal.length === 0) return [];
		return [{ from: existing.start, to: existing.end, text: translationsAttribute([...entries, [key, text]]) }, ...removal];
	});
}

/** What stands before an attribute, back to the one before it or the tag name. */
function gapBefore(source, { offset, tag, startTag }, found) {
	const previous = startTag.attributes.filter((attribute) => attribute.end <= found.start).at(-1);
	return source.slice(previous ? previous.end : offset + 1 + tag.length, found.start);
}

/** The whitespace before it goes too; a comment there would swallow what follows. */
function removeEdits(source, finding, name) {
	const found = findAttribute(finding.startTag, name);
	if (!found || found.templated || /\/[*/]/.test(gapBefore(source, finding, found))) return [];
	let from = found.start;
	while (/\s/.test(source[from - 1])) from -= 1;
	return [{ from, to: found.end, text: '' }];
}

/** One attribute that became another: a value written out that became a
 *  boolean, or a boolean that became a value (`spin-buttons="none"`). The whole
 *  attribute turns into `to`, written as it lands in the tag: a bare name or
 *  `name="value"`, so the name is what stands before `=`. Where the new
 *  attributes depend on the value, `to` maps each written value to what it
 *  becomes, one attribute or more (`only="md"` to `hide-below="md" hide-above="md"`),
 *  and a value it does not name stays a finding. An element that already has one
 *  of the new attributes, or a templated attribute, is left alone. */
function flagEdits(source, startTag, from, to) {
	const found = findAttribute(startTag, from);
	if (!found || found.prefix || found.templated) return [];
	const written = typeof to === 'string' ? undefined : writtenText(source, found);
	const text = typeof to === 'string' ? to : written !== undefined && Object.hasOwn(to, written) ? to[written] : undefined;
	if (text === undefined) return [];
	const names = [...text.matchAll(/([a-z0-9-]+)(?:="[^"]*")?/g)].map(([, name]) => name);
	if (names.some((name) => findAttribute(startTag, name))) return [];
	return [{ from: found.start, to: found.end, text }];
}

/**
 * The parser says where an element ends: a comment or a string that looks like its
 * closing tag does not count. Without a closing tag of its own it stays as it is.
 * `attributes` go into the start tag with the new name; one the element already
 * has, under any value, makes no edit.
 */
function tagEdits(source, { offset, endOffset, tag: name, startTag }, to, attributes = {}) {
	// An element the file never closes ends past the last character.
	if (!startTag || endOffset === undefined || endOffset >= source.length || !source.startsWith(`<${name}`, offset)) return [];
	if (Object.keys(attributes).some((attribute) => findAttribute(startTag, attribute))) return [];
	const added = Object.entries(attributes).map(([attribute, value]) => ` ${attribute}="${value}"`).join('');
	const open = { from: offset + 1, to: offset + 1 + name.length, text: to + added };
	if (startTag.selfClosing && startTag.end === endOffset) return [open];
	const closing = source.lastIndexOf('</', endOffset);
	if (closing <= offset || !new RegExp(`^</${name}\\s*>$`).test(source.slice(closing, endOffset + 1))) return [];
	return [open, { from: closing + 2, to: closing + 2 + name.length, text: to, closing: true }];
}

/**
 * What stands between the start tag and the closing tag of an element, when the
 * file says it for certain: no hole a template fills (`{ }`, `${ }`, `{{ }}`)
 * and no comment, which could hold anything.
 */
function contentOf(source, { offset, endOffset, tag: name, startTag }) {
	if (!startTag || endOffset === undefined || endOffset >= source.length || !source.startsWith(`<${name}`, offset)) return undefined;
	if (startTag.selfClosing) return undefined;
	const start = startTag.end + 1;
	const closing = source.lastIndexOf('</', endOffset);
	if (closing < start || !new RegExp(`^</${name}\\s*>$`).test(source.slice(closing, endOffset + 1))) return undefined;
	const text = source.slice(start, closing);
	if (/[{}]|<!--/.test(text)) return undefined;
	return { start, end: closing, text };
}

/** Elements that stand in a line of text, and so in a `<p>`. */
const INLINE = new Set(['a', 'abbr', 'b', 'br', 'cite', 'code', 'del', 'em', 'i', 'ins', 'kbd', 'mark', 'q', 's', 'samp', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'var', 'nldd-avatar', 'nldd-badge', 'nldd-icon', 'nldd-link', 'nldd-status-dot', 'nldd-tag', 'nldd-term', 'nldd-token']);

/** Text, with or without inline elements, goes in an element of its own, such as a `<p>`. */
function wrapEdits(source, finding, wrapper) {
	const content = contentOf(source, finding);
	const inner = content?.text.trim();
	// A blank line ends raw HTML in Markdown, and indenting it leaves trailing space.
	if (!inner || /\r?\n[ \t]*\r?\n/.test(inner)) return [];
	const tags = [...inner.matchAll(/<\/?([a-zA-Z][\w-]*)/g)].map((match) => match[1].toLowerCase());
	if (tags.some((name) => !INLINE.has(name))) return [];
	const leading = /^\s*/.exec(content.text)[0];
	const trailing = /\s*$/.exec(content.text)[0];
	const base = leading.includes('\n') ? leading.slice(leading.lastIndexOf('\n') + 1) : undefined;
	let wrapped = `<${wrapper}>${inner}</${wrapper}>`;
	if (base !== undefined && inner.includes('\n')) {
		const unit = base.includes('\t') || !base ? '\t' : '  ';
		const eol = leading.includes('\r\n') ? '\r\n' : '\n';
		wrapped = `<${wrapper}>${eol}${base}${unit}${inner.replace(/\n/g, `\n${unit}`)}${eol}${base}</${wrapper}>`;
	}
	return [{ from: content.start, to: content.end, text: leading + wrapped + trailing }];
}

/**
 * A wrapper that is gone: its one child takes its place, with the wrapper's
 * attributes (its `slot`, say) and one level of indent less. `drop` names what
 * does nothing on the child; `move` names what only some children take.
 * Text, a second child or an attribute the child already has makes no edit.
 */
function unwrapEdits(source, finding, { drop = [], move = {} }) {
	const { inner, startTag, offset, endOffset, tag } = finding;
	if (!startTag || startTag.selfClosing || endOffset === undefined || !source.startsWith(`<${tag}`, offset)) return [];
	if (!inner?.startTag || inner.endOffset === undefined) return [];
	const closing = source.lastIndexOf('</', endOffset);
	if (!new RegExp(`^</${tag}\\s*>$`).test(source.slice(closing, endOffset + 1))) return [];
	// Only whitespace around the child: a comment or a hole could hold anything.
	if (source.slice(startTag.end + 1, inner.offset).trim() || source.slice(inner.endOffset + 1, closing).trim()) return [];
	const carried = [];
	for (const attribute of finding.startTag.attributes) {
		if (!attribute.name || attribute.templated) return [];
		if (drop.includes(attribute.name)) continue;
		if (move[attribute.name] && !move[attribute.name].includes(inner.tag)) return [];
		if (findAttribute(inner.startTag, attribute.name)) return [];
		carried.push(source.slice(attribute.start, attribute.end));
	}
	const lineStart = (offset) => source.lastIndexOf('\n', offset - 1) + 1;
	const indent = source.slice(lineStart(finding.offset), finding.offset);
	const innerIndent = source.slice(lineStart(inner.offset), inner.offset);
	// One line, or after other markup on its line: nothing to take back.
	const flat = lineStart(inner.offset) === lineStart(finding.offset) || /\S/.test(indent) || /\S/.test(innerIndent) || !innerIndent.startsWith(indent);
	// Text whose white space counts (a template literal, an expression, <pre>,
	// an attribute value over more lines) keeps its indent: the child is moved,
	// not reformatted. Any `{` counts on purpose: a skipped de-indent costs
	// nothing, a wrong one changes the text.
	const verbatim = /[`{]|<(pre|textarea)\b|="[^"]*\n|='[^']*\n/i.test(source.slice(inner.offset, inner.endOffset + 1));
	const unit = flat || verbatim ? '' : innerIndent.slice(indent.length);
	const nameEnd = inner.offset + 1 + inner.tag.length;
	const split = inner.startTag.attributes.length > 0 && /\n/.test(source.slice(nameEnd, inner.startTag.attributes[0].start));
	const attributeIndent = split ? /\n([ \t]*)$/.exec(source.slice(nameEnd, inner.startTag.attributes[0].start))[1] : '';
	const added = carried.map((text) => (split ? `\n${attributeIndent}${text}` : ` ${text}`)).join('');
	let text = source.slice(inner.offset, nameEnd) + added + source.slice(nameEnd, inner.endOffset + 1);
	if (unit) text = text.replaceAll(`\n${indent}${unit}`, `\n${indent}`);
	return [{ from: finding.offset, to: finding.endOffset + 1, text }];
}

/**
 * Attributes that moved to a child of their own, such as the title of a form
 * section that became an nldd-title in its header slot. The child goes first,
 * with the attributes as they were written, binding and all; on a line of its
 * own when the content of the element starts on one. An attribute a template
 * language writes into makes no edit.
 */
function childEdits(source, finding, { tag, slot, attributes }) {
	const { startTag, offset, endOffset, tag: name } = finding;
	if (!startTag || startTag.selfClosing || endOffset === undefined || !source.startsWith(`<${name}`, offset)) return [];
	const moved = attributes.map((attribute) => findAttribute(startTag, attribute)).filter(Boolean);
	if (moved.length === 0 || moved.some((attribute) => attribute.templated)) return [];
	// Nothing left in the start tag: it closes up, also when it spread over lines.
	const nameEnd = offset + 1 + name.length;
	const removals = moved.length === startTag.attributes.length && !/\/[*/]/.test(source.slice(nameEnd, startTag.end))
		? [{ from: nameEnd, to: startTag.end, text: '' }]
		: attributes.flatMap((attribute) => removeEdits(source, finding, attribute));
	const collapsed = removals.length === 1 && moved.length === startTag.attributes.length && removals[0].from === nameEnd;
	// An attribute that cannot go would end up both on the element and on the child.
	if (!collapsed && removals.length !== moved.length) return [];
	const written = moved.map((attribute) => source.slice(attribute.start, attribute.end)).join(' ');
	const child = `<${tag}${slot ? ` slot="${slot}"` : ''} ${written}></${tag}>`;
	const at = startTag.end + 1;
	const lineStart = source.lastIndexOf('\n', offset - 1) + 1;
	const indent = source.slice(lineStart, offset);
	const next = /^(\r?\n)([ \t]*)(<\/)?/.exec(source.slice(at));
	if (/\S/.test(indent) || !next) return [...removals, { from: at, to: at, text: child }];
	// Before the closing tag of an empty element the next line is one level up.
	const unit = indent.includes(' ') && !indent.includes('\t') ? '  ' : '\t';
	const childIndent = next[3] ? indent + unit : next[2];
	return [...removals, { from: at, to: at, text: `${next[1]}${childIndent}${child}` }];
}

/**
 * Old attributes that lost to another on the same element, and so did nothing:
 * `yields: { below: [above, only] }` says a pane with `above` ignored `below`.
 * What lost goes, so it does not turn into a new attribute that works. A winner
 * that is bound, or written empty, leaves it unknown whether it won: `null`.
 */
function yielded(source, startTag, yields = {}) {
	const lost = new Set();
	for (const [name, winners] of Object.entries(yields)) {
		if (!findAttribute(startTag, name)) continue;
		const present = winners.map((winner) => findAttribute(startTag, winner)).filter(Boolean);
		if (present.length === 0) continue;
		if (!present.some((found) => writtenText(source, found))) return null;
		lost.add(name);
	}
	return lost;
}

/** An edit is `{ from, to, text }` in the source. What is not certain makes none. */
function editsOf(source, finding) {
	const { fix, offset, tag, mention, startTag } = finding;
	const lost = yielded(source, startTag, fix.yields);
	if (!lost) return [];
	const kept = (entries) => entries.filter(([name]) => !lost.has(name));
	const changed = [
		...kept(Object.entries(fix.rename ?? {})).flatMap(([from, to]) => renameEdits(source, startTag, from, to)),
		...kept(Object.entries(fix.flag ?? {})).flatMap(([from, to]) => flagEdits(source, startTag, from, to)),
	];
	// What lost goes only with the change of what won, and all of it: left behind, the next
	// pass would read it as the only one and turn it into an attribute that works.
	const removals = [...lost].map((name) => removeEdits(source, finding, name));
	if (lost.size > 0 && (changed.length === 0 || removals.some((edits) => edits.length === 0))) return [];
	return [
		...changed,
		...removals.flat(),
		...Object.entries(fix.value ?? {}).flatMap(([name, values]) => valueEdits(source, startTag, name, values)),
		...(fix.remove ?? []).flatMap((name) => removeEdits(source, finding, name)),
		// A mention, such as `<nldd-x>` in a sentence, takes the new name only: with
		// attributes it would no longer be a tag that stands for the element.
		...(fix.tag && mention && !fix.attributes ? [{ from: offset + 1, to: offset + 1 + tag.length, text: fix.tag }] : []),
		...(fix.tag && !mention ? tagEdits(source, finding, fix.tag, fix.attributes) : []),
		...(fix.wrap ? wrapEdits(source, finding, fix.wrap) : []),
		...(fix.unwrap ? unwrapEdits(source, finding, fix.unwrap) : []),
		...(fix.child ? childEdits(source, finding, fix.child) : []),
		...(fix.translation ? translationEdits(source, finding, fix.translation) : []),
		// A token that got another name: the finding spans the old name in a `var()`, and
		// startsWith checks that the span still holds it.
		...(fix.token && source.startsWith(tag, offset) ? [{ from: offset, to: finding.endOffset, text: fix.token }] : []),
		// An event that got another name: the finding spans the old name in a listener.
		...(fix.event && source.startsWith(tag, offset) ? [{ from: offset, to: finding.endOffset, text: fix.event }] : []),
	];
}

/** False when a finding has a fix that does not apply here, such as with both names present. */
export const canFix = (source, finding) => editsOf(source, finding).length > 0;

const withoutComments = (source) => source.replace(/<!--[^]*?-->|\{#[^]*?#\}|\{%\s*comment\s*%\}[^]*?\{%\s*endcomment\s*%\}/g, '');

/**
 * Half a rename breaks a template, so a tag goes everywhere in a file or nowhere.
 * Control flow in text is invisible to the parser, which sees one element in
 * `{% if a %}<x>{% else %}<x>{% endif %}</x>` and in the reverse with two closers.
 * JSX has no such thing: there the parser is enough.
 * @returns {Set<string>} Tags that stay as they are.
 */
export function stuckTags(source, findings, isJsx) {
	const stuck = new Set();
	const renamed = findings.filter(({ fix }) => fix?.tag);
	for (const tag of new Set(renamed.map((finding) => finding.tag))) {
		const edits = renamed.filter((finding) => finding.tag === tag).map((finding) => editsOf(source, finding));
		const closers = withoutComments(source).match(new RegExp(`</${tag}\\s*>`, 'g'))?.length ?? 0;
		const paired = edits.filter((list) => list.length === 2).length;
		if (edits.some((list) => list.length === 0) || (!isJsx && closers !== paired)) stuck.add(tag);
	}
	return stuck;
}

const toClass = (tag) => `NLDD${toCamelCase(tag.replace(/^nldd-/, '-'))}`;
const entryPoint = (tag) => `@nldd/design-system/${tag.replace(/^nldd-/, '')}`;
const translationKey = (tag) => `components.${tag.replace(/^nldd-/, '')}`;

const escaped = (name) => name.replace(/[/@.-]/g, '\\$&');
const nameIn = (name) => new RegExp(`(?<![\\w-])${escaped(name)}(?![\\w-])`, 'g');

/** Not `.nldd-x`, `#nldd-x` or a path: those are a class, an id and a file of the app. */
const tagName = (tag) => `(?<![\\w.#/-])${escaped(tag)}(?![\\w-])`;

/** In a selector, a tag stands free: `[a="nldd-x"]` and `[a=nldd-x]` are values. */
const selectorName = (tag) => `(?<!["'=])${tagName(tag)}(?!["'])`;

/** The arguments that can only be a selector or a tag. */
const SELECTOR_CALL = /((?:querySelector(?:All)?|closest|matches|locator|createElement|getElementsByTagName)\(\s*)(["'`])([^"'`\n]*)\2/g;

function renameInScript(source, tag, to) {
	let count = 0;
	const inMarkup = source.replace(new RegExp(`(<\\\\?/?)${escaped(tag)}(?=[\\s/>])`, 'g'), (_, opening) => {
		count += 1;
		return opening + to;
	});
	const text = inMarkup.replace(SELECTOR_CALL, (call, name, quote, selector) => {
		const renamed = selector.replace(new RegExp(selectorName(tag), 'g'), () => {
			count += 1;
			return to;
		});
		return `${name}${quote}${renamed}${quote}`;
	});
	return { text, count };
}

/** Whether an attribute at `at` is on an element of HTML or of the design system,
 *  that does not have the new name `to` yet. On a component of the app it is a
 *  prop, which that component declares. */
function takesAttribute(source, at, to) {
	const open = source.lastIndexOf('<', at);
	const tag = open === -1 ? null : /^<([a-z][a-z\d]*|nldd-[a-z\d-]+)(?=\s)/.exec(source.slice(open, at));
	if (!tag) return false;
	// A `>` that is no arrow and stands in no value: the tag closed before it.
	if (source.slice(open, at).replace(/"[^"]*"|'[^']*'|=>/g, '').includes('>')) return false;
	const next = source.indexOf('<', at);
	return source.slice(open, next === -1 ? undefined : next).search(nameIn(to)) === -1;
}

/** An attribute any element takes, where it can be nothing else: in markup, in a
 *  selector, or in a call that sets or reads it. */
function renameAttribute(source, name, to) {
	const inMarkup = replaceAll(source, new RegExp(`(?<=\\s)${escaped(name)}(?==)`, 'g'), to, (at) => takesAttribute(source, at, to));
	const certain = `(?<=\\[\\s*)${escaped(name)}(?=\\s*[\\]=~|^$*])|(?<=\\b(?:[sg]et|has|remove|toggle)Attribute\\(\\s*["'\`])${escaped(name)}(?=["'\`])`;
	const inCode = replaceAll(inMarkup.text, new RegExp(certain, 'g'), to);
	return { text: inCode.text, count: inMarkup.count + inCode.count };
}

/** A selector stands before the brace of a rule, or on a line of a list that ends in a comma. */
function renameInStyles(source, tag, to) {
	let count = 0;
	const text = source
		.split('\n')
		.map((line) => {
			const brace = line.indexOf('{');
			const selector = brace === -1 ? line : line.slice(0, brace);
			const opensRule = brace !== -1 || /,\s*$/.test(line);
			if (!opensRule || /^\s*@|:\s|url\(|image-set\(/.test(selector)) return line;
			const renamed = selector.replace(new RegExp(selectorName(tag), 'g'), () => {
				count += 1;
				return to;
			});
			return renamed + line.slice(selector.length);
		})
		.join('\n');
	return { text, count };
}

function replaceAll(source, pattern, to, applies = () => true) {
	let count = 0;
	const text = source.replace(pattern, (match, ...rest) => {
		if (!applies(rest.find((part) => typeof part === 'number'))) return match;
		count += 1;
		return to;
	});
	return { text, count };
}

/**
 * Renames what names a renamed tag outside its markup, where that is certain: an
 * import and a class anywhere, a tag in a stylesheet, in a selector call or in
 * markup in a script. Not in a file with a suppression, which may be about that
 * tag, or one that defines the old tag. The rest, `linesNaming` points at.
 * @param {Map<string, string>} renamedAttributes - what went along with a tag, from `attributesOf`
 * @param {'markup' | 'script' | 'styles'} kind
 * @returns {{ source: string, fixed: number }}
 */
export function renameReferences(source, renamedTags, renamedAttributes, kind) {
	let text = source;
	let fixed = 0;
	const apply = ({ text: changed, count }) => {
		text = changed;
		fixed += count;
	};
	for (const [from, to] of renamedTags) {
		if (to === null) continue;
		if (new RegExp(`(define|customElement)\\(\\s*["'\`]${from}["'\`]`).test(source)) continue;
		apply(replaceAll(text, nameIn(entryPoint(from)), entryPoint(to)));
		apply(replaceAll(text, nameIn(toClass(from)), toClass(to)));
		if (source.includes('nldd-lint-disable')) continue;
		if (kind === 'script') apply(renameInScript(text, from, to));
		if (kind === 'styles') apply(renameInStyles(text, from, to));
	}
	if (!source.includes('nldd-lint-disable')) for (const [from, to] of renamedAttributes) apply(renameAttribute(text, from, to));
	return { source: text, fixed };
}

/**
 * The attributes named after a tag that got another name, which stand on any
 * element, such as `text-editor-command` on the buttons of nldd-text-editor.
 * They are renamed elsewhere when that tag is, or when they were in the markup.
 * @returns {Map<string, string>}
 */
export function attributesOf(rules, renamedTags, renamedInMarkup) {
	const tags = rules.flatMap(({ fix, removed }) => (fix?.tag ? removed ?? [] : []));
	const attributes = new Map();
	for (const [from, to] of rules.flatMap(({ fix }) => Object.entries(fix?.rename ?? {}))) {
		const tag = tags.find((name) => from.startsWith(`${name.replace(/^nldd-/, '')}-`));
		if (tag && (renamedTags.has(tag) || renamedInMarkup.has(from))) attributes.set(from, to);
	}
	return attributes;
}

/** Lines that still name a renamed tag, its attributes or its translation keys, for someone to look at. */
export function linesNaming(source, renamedTags, renamedAttributes) {
	const names = [
		...[...renamedTags.keys()].flatMap((tag) => [new RegExp(tagName(tag)), nameIn(translationKey(tag))]),
		...[...renamedAttributes.keys()].map(nameIn),
	];
	return source.split('\n').flatMap((line, index) => (names.some((name) => line.search(name) !== -1) ? [index + 1] : []));
}

const isSameEdit = (a, b) => a.from === b.from && a.to === b.to && a.text === b.text;

/**
 * Two edits at one place, or ranges that share a character, cannot both apply to the original offsets.
 * Two insertions at the same offset count too: the second waits for the next pass.
 */
const overlaps = (a, b) => a.from === b.from || (a.from < b.to && b.from < a.to);

/**
 * One pass of fixes. An edit that overlaps one already taken is left for the next pass, so a
 * caller applies this until `fixed` is 0, as fixUntilStable does.
 * @returns {{ source: string, fixed: number, renamedTags: Map<string, string | null>, renamedAttributes: Set<string> }}
 */
export function applyFixes(source, findings) {
	const renamedTags = new Map();
	const renamedAttributes = new Set();
	const translated = new Set();
	const unique = [];
	for (const finding of findings.filter(({ fix }) => fix)) {
		// Two keys for one element would each write `translations`: the next pass adds the second.
		if (finding.fix.translation && translated.has(finding.offset)) continue;
		const found = editsOf(source, finding).filter((edit) => !unique.some((other) => isSameEdit(edit, other)));
		// The edits of one finding go together or not at all, such as both tags of a rename.
		// One that overlaps an edit already taken, such as a wrap around this element, waits for the next pass.
		// Edits of one finding that overlap each other would corrupt the file, so that fix is not made.
		const clash = (edit, i) => unique.some((other) => overlaps(edit, other)) || found.slice(i + 1).some((other) => overlaps(edit, other));
		if (found.length === 0 || found.some(clash)) continue;
		unique.push(...found);
		// A tag that took attributes with its new name meant more than that name, so
		// what names it elsewhere is pointed at, not renamed: `null` says so.
		if (finding.fix.tag) renamedTags.set(finding.tag, finding.fix.attributes ? null : finding.fix.tag);
		for (const name of Object.keys(finding.fix.rename ?? {})) renamedAttributes.add(name);
		if (finding.fix.translation) translated.add(finding.offset);
	}
	let fixed = source;
	for (const { from, to, text } of unique.sort((a, b) => b.from - a.from)) {
		fixed = fixed.slice(0, from) + text + fixed.slice(to);
	}
	return { source: fixed, fixed: unique.filter(({ closing }) => !closing).length, renamedTags, renamedAttributes };
}
