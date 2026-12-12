import { defineConfig } from "vite";
import path from "node:path";
import electron from "vite-plugin-electron/simple";
import ports from "../../__ports.cjs";
import { validateSiteOrigin } from "./electron/site-origin";

const siteOrigin = process.env.KROPKI_SITE_URL
  ? validateSiteOrigin(process.env.KROPKI_SITE_URL)
  : "";

export default defineConfig({
  define: {
    __KROPKI_SITE_ORIGIN__: JSON.stringify(siteOrigin),
  },
  build: {
    rollupOptions: {
      input: path.join(__dirname, "electron/__no-renderer.ts"),
    },
  },
  plugins: [
    electron({
      main: {
        entry: "electron/main.ts",
      },
      preload: {
        input: path.join(__dirname, "electron/preload.ts"),
      },
    }),
  ],
  server: {
    port: ports.desktop,
    strictPort: true,
    allowedHosts: true,
  },
});
