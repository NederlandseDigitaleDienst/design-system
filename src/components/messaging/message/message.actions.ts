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

/**
 * The reactions after the user gave `emoji` or took it back: a new one goes
 * last, and one with nobody left goes.
 */
export function toggleReaction(reactions: MessageReaction[], emoji: string, selected: boolean): MessageReaction[] {
	const given = reactions.find((reaction) => reaction.emoji === emoji);
	if (selected) {
		if (!given) return [...reactions, { emoji, count: 1, mine: true }];
		return reactions.map((reaction) => (reaction === given && !reaction.mine ? { ...reaction, count: Number(reaction.count) + 1, mine: true } : reaction));
	}
	if (!given?.mine) return reactions;
	if (Number(given.count) <= 1) return reactions.filter((reaction) => reaction !== given);
	return reactions.map((reaction) => (reaction === given ? { ...reaction, count: Number(reaction.count) - 1, mine: false } : reaction));
}

export interface MessageActionDetail {
	action: MessageAction;
	rating?: MessageRating | '';
	reaction?: string;
	selected?: boolean;
}

export type TranslationKey = keyof NLDDMessageTranslations;

/** Every action, with its icon and its text. */
export const MESSAGE_ACTIONS: Record<MessageAction, { icon: string; text: TranslationKey }> = {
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

/** What may stand as a button: the rest always goes in the menu. */
export const BUTTON_ACTIONS = new Set<MessageAction>(['react', 'reply', 'copy', 'rate', 'retry']);

/** The two buttons of `rate`. */
export const RATINGS: { rating: MessageRating; icon: string; text: TranslationKey }[] = [
	{ rating: 'good', icon: 'like', text: 'components.message.good-answer-label' },
	{ rating: 'bad', icon: 'dislike', text: 'components.message.bad-answer-label' },
];

/** The emoji of `react`. */
export const REACTION_EMOJI: { emoji: string; text: TranslationKey }[] = [
	{ emoji: '👍', text: 'components.message.emoji-thumbs-up-label' },
	{ emoji: '❤️', text: 'components.message.emoji-heart-label' },
	{ emoji: '😄', text: 'components.message.emoji-smiling-face-label' },
	{ emoji: '🎉', text: 'components.message.emoji-party-popper-label' },
	{ emoji: '👀', text: 'components.message.emoji-eyes-label' },
	{ emoji: '🙏', text: 'components.message.emoji-folded-hands-label' },
];

/** Places for buttons, the menu button included: in the row under the message,
 *  in the corner of a plain message, and beside a bubble, which gives up width
 *  for them. */
export const PLACES = { row: 5, plain: 4, bubble: 2 };

/** What stands as a button, and what goes in the menu. */
export interface MessageActionLayout {
	buttons: MessageAction[];
	menu: MessageAction[];
	more: boolean;
}
