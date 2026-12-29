/**
 * What a project writes itself, such as the name of a file or the value of an attribute, as code in a
 * message or a report: a backtick or a line break in it would end that.
 */
export const code = (text) => `\`${String(text).replace(/[`\p{Cc}]/gu, '')}\``;
