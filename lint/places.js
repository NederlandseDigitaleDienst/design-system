/**
 * Findings as a list of places per rule: how an upgrade reports what is left.
 * Counting and grouping them is here, so the report, the summary and the
 * corpus cannot come to different numbers.
 */

/** Errors first, then the rule with the most places. */
const bySize = (a, b) => Number(b.severity === 'error') - Number(a.severity === 'error') || b.places.length - a.places.length;

/** @param {{ places: object[] }[]} entries */
export const countPlaces = (entries) => entries.reduce((sum, { places }) => sum + places.length, 0);

/**
 * Collects places under their rule. What is known about the rule comes from
 * the first place that names it.
 */
export function placesPerRule() {
	const entries = new Map();
	return {
		add({ rule, severity, message }, place) {
			if (!entries.has(rule)) entries.set(rule, { rule, severity, message, places: [] });
			entries.get(rule).places.push(place);
		},
		list: () => [...entries.values()].sort(bySize),
	};
}

/** How many places wait for a choice: in the source, and on the running page where one was read. */
export const choicesIn = ({ work, unread, rendered }) => ({ source: countPlaces(work) + unread.length, rendered: countPlaces(rendered?.work ?? []) });
