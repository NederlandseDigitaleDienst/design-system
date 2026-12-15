import type { NLDDMessageTranslations } from './message.i18n.js';

export type MessageAction = 'react' | 'reply' | 'copy' | 'rate' | 'retry' | 'read-aloud' | 'share' | 'forward' | 'edit' | 'delete';
export type MessageRating = 'good' | 'bad';

/** One emoji under a message: how many gave it, and whether the user is one of them. */
export interface MessageReaction {
	emoji: string;
	count: number;
	mine?: boolean;
	names?: string[];
}

/** Reads `reactions` as JSON; anything else is no reactions. */
export const reactionsConverter = {
	fromAttribute(value: string | null): MessageReaction[] {
		try {
			const list: unknown = JSON.parse(value || '[]');
			return Array.isArray(list) ? list : [];
		} catch {
			return [];
		}
	},
	toAttribute(value: MessageReaction[]): string {
		return JSON.stringify(value);
	},
};

export interface MessageActionDetail {
	action: MessageAction;
	rating?: MessageRating | '';
	reaction?: string;
	selected?: boolean;
}

export type Key = keyof NLDDMessageTranslations;

/** Every action, in the order they stand, with its icon and its text. */
export const MESSAGE_ACTIONS: Record<MessageAction, { icon: string; text: Key }> = {
	react: { icon: 'add-emoji', text: 'components.message.to-add-emoji-action' },
	reply: { icon: 'reply', text: 'components.message.to-reply-action' },
	copy: { icon: 'copy', text: 'components.message.copy-action' },
	rate: { icon: 'like', text: 'components.message.good-answer-label' },
	retry: { icon: 'refresh', text: 'components.message.retry-action' },
	'read-aloud': { icon: 'high-volume', text: 'components.message.read-aloud-action' },
	share: { icon: 'share', text: 'components.message.to-share-action' },
	forward: { icon: 'arrow-turn-up-right', text: 'components.message.to-forward-action' },
	edit: { icon: 'edit', text: 'components.message.to-edit-action' },
	delete: { icon: 'delete', text: 'components.message.to-delete-action' },
};

export const ORDER = Object.keys(MESSAGE_ACTIONS) as MessageAction[];

/** What may stand as a button: the rest always goes in the menu. */
export const AS_BUTTON = new Set<MessageAction>(['react', 'reply', 'copy', 'rate', 'retry']);

/** The two buttons of `rate`. */
export const RATINGS: { rating: MessageRating; icon: string; text: Key }[] = [
	{ rating: 'good', icon: 'like', text: 'components.message.good-answer-label' },
	{ rating: 'bad', icon: 'dislike', text: 'components.message.bad-answer-label' },
];

/** The emoji of `react`. */
export const EMOJI: { emoji: string; text: Key }[] = [
	{ emoji: '👍', text: 'components.message.thumbs-up-label' },
	{ emoji: '❤️', text: 'components.message.heart-label' },
	{ emoji: '😄', text: 'components.message.smiling-face-label' },
	{ emoji: '🎉', text: 'components.message.party-popper-label' },
	{ emoji: '👀', text: 'components.message.eyes-label' },
	{ emoji: '🙏', text: 'components.message.folded-hands-label' },
];

/** Places beside the message, and in the row under it, the menu button included. */
export const PLACES_BESIDE = 2;
export const PLACES_IN_ROW = 5;

/** How long the outcome of copying from the menu stays after a tap. */
export const TOUCH_DURATION_MS = 2000;

/** What stands as a button, and what goes in the menu. */
export interface MessageActionLayout {
	buttons: MessageAction[];
	menu: MessageAction[];
	more: boolean;
}
