import { afterParse } from './after-parse.js';

/**
 * Layout reads for many hosts, in one pass.
 *
 * A host that measures itself when it renders (an offsetHeight, a
 * getComputedStyle) forces the browser to lay out the page as it is at that
 * moment. A page with many of them, each reading after the previous one wrote,
 * lays out once per host, and each of those layouts is of a page that has
 * grown: quadratic. Reading for all of them first and writing after is one
 * layout.
 *
 * `LayoutPass` collects the hosts that ask in the same tick, and runs them
 * together: at the next microtask, or after the parse while the page is still
 * loading (see afterParse). `FramePass` does so at the next animation frame.
 * `sharedResizeObserver` does the same for resize notifications: one observer
 * for every host of a component, so its callback gets them all at once, where
 * an observer per host calls back once per host.
 */
export class LayoutPass<T> {
	private _pending = new Set<T>();

	/** @param run gets every host that asked, in the order they asked. It must
	 *  not throw: the pass has already let go of its hosts, so one that throws
	 *  drops the rest of that pass. */
	constructor(private _run: (hosts: T[]) => void) {}

	/** Adds a host to the next pass. `doc` only counts for the first host of a
	 *  pass: a host from another document, such as an iframe, runs when the
	 *  pass does. */
	schedule(host: T, doc: Document = document): void {
		const scheduled = this._pending.size > 0;
		this._pending.add(host);
		if (scheduled) return;
		if (!afterParse(this._flush, doc)) queueMicrotask(this._flush);
	}

	/** Takes a host out of the next pass, when it left the page. */
	cancel(host: T): void {
		this._pending.delete(host);
	}

	/** Runs the pass now, for a caller that cannot wait for it. The run that
	 *  was scheduled still comes, and finds nothing, or what asked since. */
	flush = (): void => this._flush();

	private _flush = (): void => {
		if (!this._pending.size) return;
		const hosts = [...this._pending];
		this._pending.clear();
		this._run(hosts);
	};
}

/**
 * Work for many hosts at the next animation frame, in one callback.
 *
 * A host that asks for its own frame gets its own callback, and the browser
 * runs the microtasks between two callbacks: a Lit render of the host before
 * lands between them, so each host reads a layout that the one before it has
 * just changed. One frame for all of them lets `run` read for every host
 * first and write after, so the page lays out once.
 *
 * Like LayoutPass above, but at the next animation frame instead of the next
 * microtask, for work that waits for the frame, such as measuring after a
 * resize or a first render. A hidden tab runs no frames, so the pass waits
 * until the tab shows again.
 */
export class FramePass<T> {
	private _pending = new Set<T>();
	private _frame: number | null = null;

	/** @param run gets every host that asked, in the order they asked. It must
	 *  not throw: the pass has already let go of its hosts, so one that throws
	 *  drops the rest of that pass. */
	constructor(private _run: (hosts: T[]) => void) {}

	/** Adds a host to the next frame. */
	schedule(host: T): void {
		this._pending.add(host);
		this._frame ??= requestAnimationFrame(this._flush);
	}

	/** Takes a host out of the next frame, when it left the page. */
	cancel(host: T): void {
		this._pending.delete(host);
	}

	private _flush = (): void => {
		this._frame = null;
		if (!this._pending.size) return;
		const hosts = [...this._pending];
		this._pending.clear();
		this._run(hosts);
	};
}

/** One ResizeObserver for every host of a component. */
export interface SharedResizeObserver<T extends object> {
	observe(target: Element, host: T): void;
	/** Stops watching one target for this host. */
	unobserve(target: Element, host: T): void;
	/** Stops watching every target of this host. */
	unobserveAll(host: T): void;
}

/**
 * @param onResize gets the hosts with a target that changed size, each once,
 *   and only those still in the page.
 *   Like any ResizeObserver, a target is reported once when it is observed,
 *   also for a host that joins a target another host already observes: the
 *   hosts that were there get that report too.
 */
export function sharedResizeObserver<T extends object>(
	onResize: (hosts: T[], entriesOf: (host: T) => ResizeObserverEntry[]) => void,
): SharedResizeObserver<T> {
	// A target can belong to more hosts, such as one anchor for two bars.
	const hostsOf = new WeakMap<Element, Set<T>>();
	// Weak, so this map keeps no host alive. hostsOf does, for as long as one
	// of its targets lives: call unobserveAll when a host leaves.
	const targetsOf = new WeakMap<T, Set<Element>>();
	let observer: ResizeObserver | null = null;
	return {
		observe(target, host) {
			observer ??= new ResizeObserver((entries) => {
				const hosts = new Set<T>();
				// The entries of this batch, grouped by host, so a host that reads a
				// changed size (a width, a border box) gets its own. A host with more
				// than one target, such as a toolbar watching itself and each item,
				// gets all of them.
				const entriesByHost = new Map<T, ResizeObserverEntry[]>();
				for (const entry of entries) {
					hostsOf.get(entry.target)?.forEach((of) => {
						hosts.add(of);
						const list = entriesByHost.get(of) ?? [];
						list.push(entry);
						entriesByHost.set(of, list);
					});
				}
				// A host that left the page in the same tick is not reported.
				const live = [...hosts].filter((of) => !(of instanceof Node) || of.isConnected);
				if (live.length) onResize(live, (host) => entriesByHost.get(host) ?? []);
			});
			const hosts = hostsOf.get(target) ?? new Set<T>();
			hostsOf.set(target, hosts);
			const joins = hosts.size > 0 && !hosts.has(host);
			hosts.add(host);
			const targets = targetsOf.get(host) ?? new Set<Element>();
			targetsOf.set(host, targets);
			targets.add(target);
			// Observing a target again reports nothing, so a host that joins one
			// would wait for the next resize.
			if (joins) observer.unobserve(target);
			observer.observe(target);
		},
		unobserve(target, host) {
			const hosts = hostsOf.get(target);
			hosts?.delete(host);
			if (!hosts?.size) {
				observer?.unobserve(target);
				hostsOf.delete(target);
			}
			const targets = targetsOf.get(host);
			targets?.delete(target);
			if (targets && !targets.size) targetsOf.delete(host);
		},
		unobserveAll(host) {
			for (const target of targetsOf.get(host) ?? []) {
				const hosts = hostsOf.get(target);
				hosts?.delete(host);
				if (hosts?.size) continue;
				observer?.unobserve(target);
				hostsOf.delete(target);
			}
			targetsOf.delete(host);
		},
	};
}
