/**
 * What a project writes itself, such as the name of a file or the value of an attribute, as code in a
 * message or a report: a backtick or a line break in it would end that, so the name shows without them. Two backticks with nothing between them are no code, so an empty one holds a space.
 */
export const code = (text) => `\`${String(text).replace(/[`\p{Cc}]/gu, '') || ' '}\``;
