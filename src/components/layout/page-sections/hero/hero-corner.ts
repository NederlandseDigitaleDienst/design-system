import type { HeroMainPosition } from './hero.js';
import { setState } from '../../../../utilities/element-state.js';

export type HeroCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';


const CORNERS: readonly HeroCorner[] = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

/** What the corner logic reads off the hero. */
interface CornerHost extends HTMLElement {
	corner: string | null;
	mainPosition: HeroMainPosition;
	mainWidth: string;
	readonly _hasMedia: boolean;
	readonly _overlaps: boolean;
}

/* A content area that overlaps crosses the bottom edge of the image, so for the
 * corners it stands where the bottom position on the same side stands. */
type CornerPosition = Exclude<HeroMainPosition, 'overlap-left' | 'overlap-center' | 'overlap-right'>;

const OVERLAP_AS = new Map<string, CornerPosition>([
	['overlap-left', 'bottom-left'],
	['overlap-center', 'bottom-center'],
	['overlap-right', 'bottom-right'],
]);

/* The media corner per position of the content area, curated from the Rijkshuisstijl
 * examples rather than derived: always a corner the content area leaves free. */
const AUTO_MEDIA_CORNER: Record<CornerPosition, HeroCorner> = {
	'bottom-left': 'top-right',
	'bottom-center': 'top-right',
	'top-center': 'bottom-right',
	'bottom-right': 'bottom-left',
	'top-left': 'top-right',
	'top-right': 'top-left',
	'left': 'top-right',
	'right': 'top-left',
};

/* Without media the content area is the whole hero: the free corner is at the top,
 * on the side the text does not start from. */
function autoCornerWithoutMedia(position: HeroMainPosition): HeroCorner {
	return position.endsWith('right') ? 'top-left' : 'top-right';
}

/* The content area's own corner: the one pointing diagonally into the media. A content area
 * that spans a full side has none; a centered one takes the side of the media corner. */
function mainCornerFor(position: CornerPosition, mediaCorner: HeroCorner): HeroCorner | null {
	if (position === 'top-center') return `bottom-${mediaCorner.endsWith('left') ? 'left' : 'right'}`;
	if (position === 'bottom-center') return `top-${mediaCorner.endsWith('left') ? 'left' : 'right'}`;
	return MAIN_CORNER[position];
}

const MAIN_CORNER: Record<Exclude<CornerPosition, 'top-center' | 'bottom-center'>, HeroCorner | null> = {
	'bottom-left': 'top-right',
	'bottom-right': 'top-left',
	'top-left': 'bottom-right',
	'top-right': 'bottom-left',
	'left': null,
	'right': null,
};

/** The media corners the content area stands on, where a rounded corner would vanish. */
function coveredCorners(host: CornerHost, position: CornerPosition): HeroCorner[] {
	if (position === 'left') return ['top-left', 'bottom-left'];
	if (position === 'right') return ['top-right', 'bottom-right'];
	const center = position === 'top-center' || position === 'bottom-center';
	if (host.mainWidth !== 'full') return center ? [] : [position as HeroCorner];
	const vertical = position.startsWith('top') ? 'top' : 'bottom';
	return [`${vertical}-left`, `${vertical}-right`];
}

function clear(host: HTMLElement): void {
	host.removeAttribute('data-media-corner');
	host.removeAttribute('data-main-corner');
	setState(host, 'corner-covered', false);
	setState(host, 'corner-unknown', false);
}

/**
 * Works out which corners are rounded and writes them onto the host as
 * `data-media-corner` and `data-main-corner`, which the corner stylesheet
 * keys off. Without `corner`, or where a corner does not fit the shape
 * language, both are removed and the hero is rectangular.
 */
export function applyCorner(host: CornerHost): void {
	if (host.corner === null || host.corner === undefined) {
		clear(host);
		return;
	}

	// An unknown main-position is the default, as on the hero itself.
	const position: CornerPosition = host._overlaps
		? OVERLAP_AS.get(host.mainPosition) ?? 'bottom-left'
		: host.mainPosition as CornerPosition;

	const value = host.corner.trim();
	const chosen = CORNERS.includes(value as HeroCorner) ? value as HeroCorner : null;
	const covered = host._hasMedia ? coveredCorners(host, position) : [];

	let mediaCorner = chosen ?? (host._hasMedia ? AUTO_MEDIA_CORNER[position] : autoCornerWithoutMedia(position));
	if (!chosen && covered.includes(mediaCorner)) {
		// A full-width strip covers both corners on its edge: move to the
		// other edge, on the same side.
		const horizontal = mediaCorner.endsWith('left') ? 'left' : 'right';
		mediaCorner = `${mediaCorner.startsWith('top') ? 'bottom' : 'top'}-${horizontal}`;
	}

	// A content area that overlaps keeps its distance from the edge, so it does not
	// form one shape with the image and stays square.
	const mainCorner = host._hasMedia && host.mainWidth !== 'full' && !host._overlaps ? mainCornerFor(position, mediaCorner) : null;

	host.setAttribute('data-media-corner', mediaCorner);
	if (mainCorner) host.setAttribute('data-main-corner', mainCorner);
	else host.removeAttribute('data-main-corner');

	setState(host, 'corner-covered', chosen !== null && covered.includes(chosen));
	setState(host, 'corner-unknown', chosen === null && value !== '' && value !== 'auto');
}

const LIMITS = ['--_hero-media-corner-limit', '--_hero-main-corner-limit'] as const;

/**
 * Caps the radius at a third of the shortest side of the area it rounds, so a
 * low hero (a single title without media, a small `media-height`) keeps a
 * corner rather than turning into a drop. Fed by a ResizeObserver on the media
 * and the content area; the content area's own limit only counts without media, where it is
 * the whole hero. An area that is not shown measures zero and keeps its limit.
 */
export function limitCorner(host: HTMLElement, entries: readonly ResizeObserverEntry[]): void {
	const limits = pendingLimits.get(host) ?? new Map<string, string>();
	for (const entry of entries) {
		const box = entry.borderBoxSize?.[0];
		const width = box?.inlineSize ?? entry.contentRect.width;
		const height = box?.blockSize ?? entry.contentRect.height;
		if (!width || !height) continue;
		const limit = entry.target.classList.contains('hero__media') ? LIMITS[0] : LIMITS[1];
		limits.set(limit, `${Math.min(width, height) / 3}px`);
	}
	if (!limits.size || pendingLimits.has(host)) return;
	pendingLimits.set(host, limits);
	// The radius narrows the content area it rounds, which the observer watches. Written
	// in its own callback, that is a resize the observer cannot deliver, and the
	// browser reports a ResizeObserver loop. A frame later it is a new one.
	pendingFrames.set(host, requestAnimationFrame(() => {
		pendingLimits.delete(host);
		pendingFrames.delete(host);
		for (const [limit, value] of limits) {
			if (host.style.getPropertyValue(limit) !== value) host.style.setProperty(limit, value);
		}
	}));
}

/** Limits measured but not yet written, per hero, and the frame that writes them. */
const pendingLimits = new WeakMap<HTMLElement, Map<string, string>>();
const pendingFrames = new WeakMap<HTMLElement, number>();

export function clearCornerLimits(host: HTMLElement): void {
	const frame = pendingFrames.get(host);
	if (frame !== undefined) cancelAnimationFrame(frame);
	pendingFrames.delete(host);
	pendingLimits.delete(host);
	for (const limit of LIMITS) host.style.removeProperty(limit);
}
