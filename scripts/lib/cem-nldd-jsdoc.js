/**
 * Feeds this repo's file-level JSDoc into the Custom Elements Manifest.
 *
 * The analyzer reads JSDoc attached to the class declaration. Our components
 * put one block at the top of the file instead, which may document several
 * elements separated by @element lines. Without this plugin the manifest kept
 * the attributes (those come from the decorators) but lost almost everything
 * written by hand: 7 of 112 slots, 9 descriptions, and events guessed from the
 * dispatch call, which for a component emitting through a helper produced the
 * name of the variable rather than the event.
 *
 * It reuses the parser behind skills/nldd-design/reference.md, so the manifest and the
 * reference cannot describe the same component differently.
 */

import { readFileSync } from 'node:fs';
import { extractComponentBlocks, parseComponent } from './component-jsdoc.js';
import { createLiteralTypeResolver } from './cem-literal-types.js';

/** Ships a custom element but is not consumer-facing; the reference skips it too. */
const INTERNAL_TAGS = new Set(['nldd-field-sheet', 'nldd-lqip-encoder']);

function deprecationOf(description) {
	return description.replace(/^@deprecated\s*/, '') || true;
}

export function nlddFileLevelJsdoc() {
	return {
		name: 'nldd-file-level-jsdoc',
		packageLinkPhase({ customElementsManifest }) {
			const literalTypes = createLiteralTypeResolver(
				(customElementsManifest.modules ?? []).map((m) => m.path),
			);

			// Sorted by path: the analyzer emits modules in the order the file system
			// hands them over, which differs between a macOS laptop and the Linux CI
			// runner. Committing the manifest and checking it for drift only works if
			// the same source always produces the same bytes.
			(customElementsManifest.modules ?? []).sort((a, b) => a.path.localeCompare(b.path));

			for (const module of customElementsManifest.modules ?? []) {
				module.declarations = (module.declarations ?? []).filter(
					(d) => !(d.customElement && INTERNAL_TAGS.has(d.tagName)),
				);
				const elements = module.declarations.filter((d) => d.customElement && d.tagName);
				if (elements.length === 0) continue;

				let source;
				try {
					source = readFileSync(module.path, 'utf8');
				} catch {
					continue;
				}
				const documented = new Map(
					extractComponentBlocks(source)
						.flatMap((block) => parseComponent(block, module.path, elements[0].tagName) ?? [])
						.map((c) => [c.tag, c]),
				);

				for (const element of elements) {
					// The manifest describes the public API, so the internals go: private
					// and protected members, and the underscore-prefixed ones this repo
					// uses for handlers and for state a parent sets on its children. They
					// are the bulk of the file and mean nothing to a consumer.
					element.members = (element.members ?? []).filter(
						(m) => !m.name?.startsWith('_') && m.privacy !== 'private' && m.privacy !== 'protected',
					);

					// A TypeScript alias says nothing to a tool reading the manifest, so
					// `Appearance` is spelled out next to it. Done before the JSDoc below,
					// which can only add attributes the decorators do not have.
					for (const attribute of element.attributes ?? []) {
						const literals = literalTypes(module.path, element.name, attribute.fieldName);
						if (literals) attribute.expandedType = { text: literals };
					}

					const doc = documented.get(element.tagName);
					if (!doc) continue;

					if (doc.summary) element.description = doc.summary;

					// Written documentation wins over inference: the analyzer derives
					// event names from the dispatchEvent call, which is wrong wherever a
					// component emits through a helper.
					if (doc.events.length > 0) {
						element.events = doc.events.map((e) => ({ name: e.name, description: e.description }));
					}

					// Not part of the manifest schema: the linter reads it to tell plain
					// HTML the component styles from HTML an app styles itself.
					if (doc.accepts.length > 0) element.accepts = doc.accepts;

					if (doc.cssProperties.length > 0) {
						element.cssProperties = doc.cssProperties.map((p) => ({ name: p.name, description: p.description }));
					}

					// Not part of the schema either: the website searches the keywords
					// and links the related components under the example.
					if (doc.keywords.length > 0) element.keywords = doc.keywords;
					if (doc.related.length > 0) element.related = doc.related;

					// Not part of the schema either: the members say which methods a
					// class has, not which a consumer calls, and with what.
					if (doc.methods.length > 0) element.methods = doc.methods.map((m) => ({ name: m.name, description: m.description }));

					if (doc.slots.length > 0) {
						element.slots = doc.slots.map((s) => ({ name: s.name, description: s.description }));
					}

					// The decorator carries the type and the attribute name, the JSDoc the
					// prose. Neither replaces the other, so only the description is merged,
					// and the JSDoc type only where the source gave none (a name read off
					// observedAttributes).
					const ownDocs = new Map(doc.attrs.map((a) => [a.name, a]));
					for (const attribute of element.attributes ?? []) {
						const { description, type } = ownDocs.get(attribute.name) ?? {};
						if (!description) continue;
						attribute.description = description;
						if (type && !attribute.type) attribute.type = { text: type };
						if (description.startsWith('@deprecated')) attribute.deprecated = deprecationOf(description);
					}

					// Some attributes have no decorator of their own: the form API a
					// component forwards to its native form, or what a parent reads off
					// its children. They are public API, so the manifest lists them too.
					const declared = new Set((element.attributes ?? []).map((a) => a.name));
					for (const { name, type, description, forChildren, forDescendants, global } of doc.attrs) {
						if (declared.has(name)) continue;
						const attribute = { name, description };
						if (type) attribute.type = { text: type };
						if (forChildren) attribute.forChildren = true;
						if (forDescendants) attribute.forDescendants = true;
						if (global) attribute.global = true;
						if (description.startsWith('@deprecated')) attribute.deprecated = deprecationOf(description);
						(element.attributes ??= []).push(attribute);
					}
				}
			}
		},
	};
}
