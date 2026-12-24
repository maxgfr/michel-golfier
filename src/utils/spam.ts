// Shared by the contact form and its API route: keep this file free of server-only imports.

export const LINK_ERROR_MESSAGE =
  "Les liens ne sont pas acceptés, veuillez les retirer.";

// Spam detection: random characters without spaces or meaning
export function looksLikeSpam(text: string): boolean {
  // Too many randomly mixed letters
  const randomPattern = /^[A-Za-z]{25,}$/;
  if (randomPattern.test(text.trim())) {
    return true;
  }
  
  // Abnormal upper/lower case ratio (frequent alternation). The capital that starts
  // a word does not count: "Al De La Cruz" is a name.
  const upperLowerAlternations = (text.match(/[a-z][A-Z]|\B[A-Z][a-z]/g) || []).length;
  if (text.length > 10 && upperLowerAlternations > text.length * 0.3) {
    return true;
  }
  
  return false;
}

// The message can be 50,000 characters long: every pattern below must run in
// linear time, hence the split into small tokens instead of one large regex.

const LINK_MARKUP = /<a[\s/>]|\[url/i;

const OWN_HOST = "(?:[a-z0-9-]+\\.)*michelgolfier\\.fr";
const OWN_URL = new RegExp(
  `^https?://${OWN_HOST}(?::\\d+)?[.,;:!'")\\]}>*_»”’…]*$`,
  "i"
);
const OWN_DOMAIN = new RegExp(`^${OWN_HOST}[._%+-]*$`, "i");

// Latin letters with accents, Greek, Cyrillic, CJK... so that "andré@example.fr"
// or an internationalized domain stays in one piece.
const LETTER_OR_DIGIT = "a-z0-9\\u00c0-\\u1fff\\u3040-\\ud7ff";

// TLDs that are also ordinary French words (de, me, la, est, ca, es...) are left
// out on purpose: a missing space after a full stop must not look like a domain.
const COMMON_TLDS =
  "com|net|org|info|biz|fr|be|ch|uk|co|io|ru|cn|cc|ly|tk|xyz|top|shop|store|online|site|club|link|click|live|app|dev|icu|vip";
const BARE_DOMAIN = new RegExp(
  `[${LETTER_OR_DIGIT}]\\.(?:${COMMON_TLDS})(?![${LETTER_OR_DIGIT}])`,
  "i"
);

// Messaging links common in scams. Their TLD is not in the list above, so the
// slash is required and the host must not be the end of a longer word.
const MESSAGING_LINK = new RegExp(
  `(?:^|[^${LETTER_OR_DIGIT}_@-])(?:t|wa|telegram|m)\\.me/`,
  "i"
);

const EMAIL_HOST = new RegExp(`[${LETTER_OR_DIGIT}]\\.[a-z]{2}`, "i");

function isEmailAddress(token: string): boolean {
  const parts = token.split("@");
  return parts.length === 2 && EMAIL_HOST.test(parts[1]);
}

// E-mail addresses and links to michelgolfier.fr are allowed
export function containsLink(text: string): boolean {
  if (LINK_MARKUP.test(text) || MESSAGING_LINK.test(text)) {
    return true;
  }

  // Full URLs come first, so that "https://user@evil.com" is not mistaken for an
  // e-mail address. Only the scheme and the authority are captured.
  const urls: string[] = text.match(/https?:\/\/[^\s/?#\\]*/gi) ?? [];
  if (urls.some((url) => !OWN_URL.test(url))) {
    return true;
  }

  const tokens: string[] =
    text.match(
      new RegExp(`[${LETTER_OR_DIGIT}][${LETTER_OR_DIGIT}._%+@-]*`, "gi")
    ) ?? [];
  return tokens.some(
    (token) =>
      !isEmailAddress(token) &&
      !OWN_DOMAIN.test(token) &&
      (/\bwww\./i.test(token) || BARE_DOMAIN.test(token))
  );
}
