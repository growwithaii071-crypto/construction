import { cookies } from "next/headers";
import {
  OAUTH_INTENT_COOKIE,
  parseOAuthIntent,
  type OAuthIntent,
} from "@/lib/oauth-intent";

/** Read signup intent set by Google button before OAuth redirect. */
export async function getOAuthIntent(): Promise<OAuthIntent> {
  try {
    const jar = await cookies();
    return parseOAuthIntent(jar.get(OAUTH_INTENT_COOKIE)?.value);
  } catch {
    return "client";
  }
}

export async function clearOAuthIntent() {
  try {
    const jar = await cookies();
    jar.delete(OAUTH_INTENT_COOKIE);
  } catch {
    /* ignore — edge/readonly cookie stores */
  }
}
