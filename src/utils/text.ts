/**
 * French typography for texts typed with a plain keyboard: curly apostrophes, and
 * no-break spaces where the text already has a space before `:;!?»` or after `«`.
 * Only touches apostrophes between two letters, so the attributes of a piece of
 * HTML are left alone.
 */
export function frenchTypography(text: string): string {
  return text
    .replace(/([a-zÀ-ÿœ])'(?=[a-zÀ-ÿœ])/gi, "$1’")
    .replace(/ (?=[:;!?»])/g, "\u00a0")
    .replace(/« /g, "«\u00a0");
}
