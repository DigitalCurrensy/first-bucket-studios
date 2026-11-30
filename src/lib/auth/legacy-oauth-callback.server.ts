import type { BetterAuthPlugin } from "better-auth";

/**
 * Better Auth 1.7 serves generic OAuth on `/callback/:id`. This app's broker
 * client is registered for the 1.6 path `/oauth2/callback/:id` (see
 * `preview.ts`). Keep sending that redirect URI, and rewrite the callback
 * request onto the 1.7 route before it is dispatched.
 */
const LEGACY_MARKER = "/oauth2/callback/";

export function legacyOAuthCallbackPath(providerId: string): string {
  return `/oauth2/callback/${providerId}`;
}

/** Rewrite a legacy callback URL onto `/callback/:id`, or return null. */
export function rewriteLegacyOAuthCallbackUrl(url: string): string | null {
  const parsed = new URL(url);
  const index = parsed.pathname.indexOf(LEGACY_MARKER);
  if (index === -1) return null;
  const rest = parsed.pathname.slice(index + LEGACY_MARKER.length);
  parsed.pathname = `${parsed.pathname.slice(0, index)}/callback/${rest}`;
  return parsed.toString();
}

export function legacyOAuthCallbackPlugin(
  providerIds: readonly string[],
): BetterAuthPlugin {
  const ids = new Set(providerIds);
  return {
    id: "legacy-oauth-callback",
    init(ctx) {
      return {
        context: {
          socialProviders: ctx.socialProviders.map((provider) => {
            if (!ids.has(provider.id) || provider.callbackPath) return provider;
            return {
              ...provider,
              callbackPath: legacyOAuthCallbackPath(provider.id),
            };
          }),
        },
      };
    },
    async onRequest(request) {
      const next = rewriteLegacyOAuthCallbackUrl(request.url);
      if (!next) return;
      return { request: new Request(next, request) };
    },
  };
}
