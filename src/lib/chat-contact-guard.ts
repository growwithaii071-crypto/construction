/** Detect email / phone sharing attempts in marketplace chat. */

const EMAIL_RE =
  /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;

/** Obfuscated emails: name at domain dot com */
const EMAIL_OBFUSCATED_RE =
  /\b[A-Z0-9._%+-]+\s*(?:@|\[\s*at\s*\]|\(\s*at\s*\)|\bat\b)\s*[A-Z0-9.-]+\s*(?:\.|\[\s*dot\s*\]|\(\s*dot\s*\)|\bdot\b)\s*[A-Z]{2,}\b/i;

/**
 * Phone-like digit runs (UK/IN/international), allowing spaces, dashes, dots, brackets.
 * Requires at least 7 digits so short codes / prices are less likely to false-positive.
 */
const PHONE_RE =
  /(?:\+?\d{1,3}[\s().-]*)?(?:\(?\d{2,5}\)?[\s().-]*){1,4}\d{2,5}(?:\s*(?:ext|x|extension)\.?\s*\d{1,6})?/i;

const CONTACT_BLOCK_MESSAGE =
  "For your safety, don’t share mobile numbers or email addresses in chat. Keep communication on HomeCreww.";

function digitCount(s: string): number {
  return (s.match(/\d/g) ?? []).length;
}

/** True when text looks like it includes an email or phone number. */
export function containsContactDetails(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;

  if (EMAIL_RE.test(trimmed) || EMAIL_OBFUSCATED_RE.test(trimmed)) {
    return true;
  }

  // Scan for phone-like spans; require 7+ digits in the matched slice
  const phoneGlobal = new RegExp(PHONE_RE.source, "gi");
  let match: RegExpExecArray | null;
  while ((match = phoneGlobal.exec(trimmed)) !== null) {
    if (digitCount(match[0]) >= 7) return true;
  }

  return false;
}

export function contactDetailsBlockedMessage(): string {
  return CONTACT_BLOCK_MESSAGE;
}
