import { describe, expect, test } from "bun:test";

const trustedOrigin = "https://kropki-ii6hw6w-preview-4200.runable.site";

describe("API CORS origin filtering", () => {
  test("reflects only the configured WEBSITE_URL origin", async () => {
    process.env.WEBSITE_URL = trustedOrigin;
    process.env.TRUSTED_ORIGINS = "";
    process.env.DATABASE_URL ??= "file:/tmp/kropki-ci.db";
    process.env.APPLICATION_ID ??= "kropki-ii6hw6w";
    process.env.VITE_RUNABLE_AUTH_ISSUER ??= "https://auth.runable.site";
    process.env.BETTER_AUTH_SECRET ??= "kropki-ci-test-secret";

    const { default: api } = await import("../../api/index.ts");

    const requests = [
      {
        request: new Request("https://api.kropki.test/api/health", {
          method: "OPTIONS",
          headers: {
            Origin: "https://exemple-malveillant.test",
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "content-type",
          },
        }),
        allowed: false,
      },
      {
        request: new Request("https://api.kropki.test/api/health", {
          method: "OPTIONS",
          headers: {
            Origin: trustedOrigin,
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "content-type",
          },
        }),
        allowed: true,
      },
      {
        request: new Request("https://api.kropki.test/api/health", {
          method: "OPTIONS",
          headers: {
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "content-type",
          },
        }),
        allowed: false,
      },
      {
        request: new Request("https://api.kropki.test/api/health", {
          method: "GET",
          headers: { Origin: "https://exemple-malveillant.test" },
        }),
        allowed: false,
      },
    ];

    for (const item of requests) {
      const response = await api.fetch(item.request);
      const corsHeaders = [...response.headers.keys()].filter((name) =>
        name.toLowerCase().startsWith("access-control-"),
      );

      if (item.allowed) {
        expect(response.headers.get("access-control-allow-origin")).toBe(trustedOrigin);
      } else {
        expect(corsHeaders).toEqual([]);
      }
    }
  });
});
