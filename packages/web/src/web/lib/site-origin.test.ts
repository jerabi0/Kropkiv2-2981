import { describe, expect, test } from "bun:test";
import { validateSiteOrigin } from "../../../../desktop/electron/site-origin";

describe("Electron packaged site origin", () => {
  test("accepts and normalizes the configured HTTPS preview origin", () => {
    expect(
      validateSiteOrigin("https://kropki-ii6hw6w-preview-4200.runable.site/"),
    ).toBe("https://kropki-ii6hw6w-preview-4200.runable.site");
  });

  test.each([
    undefined,
    "",
    "http://kropki.example",
    "https://kropki.example/path",
    "https://kropki.example/?mode=preview",
    "https://kropki.example/#section",
    "https://*.runable.site",
    "https://user:pass@kropki.example",
  ])("rejects an invalid package origin: %s", (value) => {
    expect(() => validateSiteOrigin(value)).toThrow();
  });
});
