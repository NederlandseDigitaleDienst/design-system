/**
 * Works out what kind of control an attribute gets, and which values it offers.
 *
 * custom-elements.json knows every attribute, but for most of them only the
 * name of its type: `Appearance`, `Size | undefined`. The values behind such a
 * name are in the source, as `type Appearance = 'primary' | 'secondary' | …`,
 * so they are read from there. Type names are not unique across the package
 * (many components have their own `Size`), which is why an alias is resolved
 * from the file that declares the element, following its imports.
 *
 * The linter knows the values of more types, such as one imported from a
 * dependency (`Placement` of Floating UI). Where the source does not say, its
 * values are used: the same set a wrong value is reported against.
 *
 * Where the type is just `string` the description often lists the values
 * (`'stack' | 'row' | 'wrap'`). Those are offered as suggestions, not as the
 * only choices, because prose is not a contract.
 */

import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import ts from 'typescript';

const parsed = new Map();

function parse(file) {
	if (!parsed.has(file)) {
		const source = existsSync(file)
			? ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.ES2020, true)
			: null;
		parsed.set(file, source);
	}
	return parsed.get(file);
}

/** The file a relative import points at; the sources import `./x.js` for `x.ts`. */
function resolveImport(from, specifier) {
	if (!specifier.startsWith('.')) return null;
	const base = resolve(dirname(from), specifier);
	return [base.replace(/\.js$/, '.ts'), `${base}.ts`, base].find((candidate) => existsSync(candidate)) ?? null;
}

/** The type of an alias, or with `value` the initializer of a constant (`SPACING_SCALE`). */
function declared(statement, name, value) {
	if (!value) return ts.isTypeAliasDeclaration(statement) && statement.name.text === name ? statement.type : null;
	if (!ts.isVariableStatement(statement)) return null;
	const declaration = statement.declarationList.declarations.find((each) => ts.isIdentifier(each.name) && each.name.text === name);
	return declaration?.initializer ?? null;
}

function findAlias(file, name, seen = new Set(), value = false) {
	const key = `${file}#${name}#${value}`;
	if (seen.has(key)) return null;
	seen.add(key);
	const source = parse(file);
	if (!source) return null;
	for (const statement of source.statements) {
		const node = declared(statement, name, value);
		if (node) return { file, node };
	}
	for (const statement of source.statements) {
		const named =
			(ts.isImportDeclaration(statement) && statement.importClause?.namedBindings) ||
			(ts.isExportDeclaration(statement) && statement.exportClause);
		if (!named || !ts.isNamedImports(named) && !ts.isNamedExports(named)) continue;
		const match = named.elements.find((element) => element.name.text === name);
		if (!match || !statement.moduleSpecifier) continue;
		const target = resolveImport(file, statement.moduleSpecifier.text);
		if (target) return findAlias(target, (match.propertyName ?? match.name).text, seen, value);
	}
	return null;
}

/** The literal values of a type node, or null when it is not a closed set. */
function literalsOf(file, node, seen = new Set()) {
	if (ts.isParenthesizedTypeNode(node)) return literalsOf(file, node.type, seen);
	if (ts.isUnionTypeNode(node)) {
		const values = [];
		for (const member of node.types) {
			if (member.kind === ts.SyntaxKind.UndefinedKeyword) continue;
			if (ts.isLiteralTypeNode(member) && member.literal.kind === ts.SyntaxKind.NullKeyword) continue;
			const part = literalsOf(file, member, seen);
			if (!part) return null;
			values.push(...part);
		}
		return values;
	}
	if (ts.isLiteralTypeNode(node)) {
		if (ts.isStringLiteral(node.literal)) return [node.literal.text];
		if (ts.isNumericLiteral(node.literal)) return [node.literal.text];
		return null;
	}
	// `(typeof SPACING_SCALE)[number]`: the items of a constant array, in the order written.
	if (ts.isIndexedAccessTypeNode(node) && node.indexType.kind === ts.SyntaxKind.NumberKeyword) {
		let query = node.objectType;
		while (ts.isParenthesizedTypeNode(query)) query = query.type;
		if (!ts.isTypeQueryNode(query) || !ts.isIdentifier(query.exprName)) return null;
		const constant = findAlias(file, query.exprName.text, seen, true);
		let array = constant?.node;
		while (array && (ts.isAsExpression(array) || ts.isParenthesizedExpression(array))) array = array.expression;
		if (!array || !ts.isArrayLiteralExpression(array)) return null;
		const items = array.elements.map((element) => (ts.isStringLiteral(element) || ts.isNumericLiteral(element) ? element.text : null));
		return items.includes(null) ? null : items;
	}
	if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName)) {
		const alias = findAlias(file, node.typeName.text, seen);
		return alias ? literalsOf(alias.file, alias.node, seen) : null;
	}
	return null;
}

function typeValues(file, typeText) {
	const node = ts.createSourceFile('type.ts', `type T = ${typeText};`, ts.ScriptTarget.ES2020, true).statements[0];
	if (!node || !ts.isTypeAliasDeclaration(node)) return null;
	const values = literalsOf(file, node.type);
	return values && values.length > 1 ? [...new Set(values)] : null;
}

/** A run of quoted values in prose: `'stack' | 'row' | 'wrap'`. */
function proseValues(description = '') {
	const run = description.match(/'[^']*'(?:\s*\|\s*'[^']*')+/);
	if (!run) return null;
	return [...run[0].matchAll(/'([^']*)'/g)].map((m) => m[1]);
}

function unquote(text) {
	const match = text?.match(/^'(.*)'$|^"(.*)"$/);
	return match ? (match[1] ?? match[2]) : text;
}

/**
 * @param {string} file - absolute path of the module that declares the element
 * @param {{ name: string, type?: { text: string }, default?: string, description?: string }} attribute
 * @param {string[]} [known] - the values the linter accepts for the attribute
 * @returns {{ name: string, kind: 'boolean'|'number'|'select'|'text', values?: string[],
 *   strict?: boolean, default?: string, description: string } | null} null for
 *   an attribute a control cannot set, such as an object
 */
export function controlFor(file, attribute, known) {
	const type = (attribute.type?.text ?? 'string').replace(/\s*\|\s*(undefined|null)\b/g, '').trim();
	const base = {
		name: attribute.name,
		default: attribute.default === undefined ? undefined : unquote(attribute.default),
		description: (attribute.description ?? '').replace(/\s+/g, ' ').trim(),
	};
	if (type === 'boolean') return { ...base, kind: 'boolean' };
	if (type === 'number') return { ...base, kind: 'number' };
	if (/^(object|Function|Partial<|Record<|Array<|\{)/.test(type) || type.endsWith('[]')) return null;
	// The source keeps the order the author wrote (sm, md, lg); the linter sorts.
	const values = (type !== 'string' && typeValues(file, type)) || (known?.length > 1 ? known : null);
	if (values) return { ...base, kind: 'select', values, strict: true };
	const suggested = proseValues(attribute.description);
	if (suggested) return { ...base, kind: 'select', values: suggested, strict: false };
	return { ...base, kind: 'text' };
}
