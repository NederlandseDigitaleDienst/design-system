const MAX_CHARACTERS = 40;

/** A value as its token shows it: a long one, or one of several lines, is in the field behind the token. */
export function tokenValue(value: string): string {
	return value.length > MAX_CHARACTERS || value.trim().includes('\n') ? '…' : value;
}
