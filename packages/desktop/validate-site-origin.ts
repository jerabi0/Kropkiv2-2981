import { validateSiteOrigin } from "./electron/site-origin";

try {
  validateSiteOrigin(process.env.KROPKI_SITE_URL);
} catch (error) {
  console.error(error instanceof Error ? error.message : "Invalid KROPKI_SITE_URL.");
  process.exit(1);
}
