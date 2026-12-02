export const OAUTH_INTENT_COOKIE = "hc_oauth_intent";

export type OAuthIntent = "client" | "contractor";

export function parseOAuthIntent(value?: string | null): OAuthIntent {
  return value === "contractor" ? "contractor" : "client";
}
