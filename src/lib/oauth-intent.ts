export const OAUTH_INTENT_COOKIE = "hc_oauth_intent";

/** login = sign-in only (existing OK); client/trader = signup intents */
export type OAuthIntent = "login" | "client" | "trader";

export function parseOAuthIntent(value?: string | null): OAuthIntent {
  if (value === "trader" || value === "contractor") return "trader";
  if (value === "login") return "login";
  return "client";
}
