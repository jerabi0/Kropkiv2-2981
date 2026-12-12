export function validateSiteOrigin(value: string | undefined): string {
  if (!value || value !== value.trim() || value.includes("*")) {
    throw new Error("KROPKI_SITE_URL must be an exact HTTPS origin.");
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("KROPKI_SITE_URL must be a valid HTTPS origin.");
  }

  if (
    url.protocol !== "https:" ||
    !url.hostname ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    (value !== url.origin && value !== `${url.origin}/`)
  ) {
    throw new Error("KROPKI_SITE_URL must contain only an HTTPS origin, without path, query, fragment, credentials, or wildcard.");
  }

  return url.origin;
}
