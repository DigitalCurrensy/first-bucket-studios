import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  legacyOAuthCallbackPath,
  legacyOAuthCallbackPlugin,
  rewriteLegacyOAuthCallbackUrl,
} from "./legacy-oauth-callback.server.ts";

describe("legacy OAuth callback path", () => {
  it("keeps the broker redirect path used before Better Auth 1.7", () => {
    assert.equal(
      legacyOAuthCallbackPath("grok-google"),
      "/oauth2/callback/grok-google",
    );
  });

  it("rewrites a legacy callback onto the 1.7 route and keeps the query", () => {
    const rewritten = rewriteLegacyOAuthCallbackUrl(
      "https://preview.grok-sandbox.com/api/auth/oauth2/callback/grok-x?code=abc&state=xyz",
    );
    assert.equal(
      rewritten,
      "https://preview.grok-sandbox.com/api/auth/callback/grok-x?code=abc&state=xyz",
    );
  });

  it("leaves the 1.7 callback path alone", () => {
    assert.equal(
      rewriteLegacyOAuthCallbackUrl(
        "https://localhost:8080/api/auth/callback/grok-google?code=1",
      ),
      null,
    );
  });

  it("sets callbackPath only on the broker providers", () => {
    const plugin = legacyOAuthCallbackPlugin(["grok-google"]);
    const init = plugin.init?.({
      socialProviders: [
        { id: "grok-google" },
        { id: "grok-x", callbackPath: "/already" },
        { id: "other" },
      ],
    } as never);
    assert.ok(init && typeof init === "object" && "context" in init);
    const providers = init.context?.socialProviders as Array<{
      id: string;
      callbackPath?: string;
    }>;
    assert.deepEqual(
      providers.map((provider) => [provider.id, provider.callbackPath ?? null]),
      [
        ["grok-google", "/oauth2/callback/grok-google"],
        ["grok-x", "/already"],
        ["other", null],
      ],
    );
  });
});
