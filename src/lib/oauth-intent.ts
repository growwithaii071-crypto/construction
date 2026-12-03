export const OAUTH_INTENT_COOKIE = "hc_oauth_intent";

export type OAuthIntent = "client" | "trader";

export function parseOAuthIntent(value?: string | null): OAuthIntent {
  if (value === "trader" || value === "contractor") return "trader";
  return "client";
}
