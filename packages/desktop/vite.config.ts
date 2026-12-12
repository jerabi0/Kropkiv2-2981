import { defineConfig } from "vite";
import path from "node:path";
import electron from "vite-plugin-electron/simple";
import ports from "../../__ports.cjs";
import { validateSiteOrigin } from "./electron/site-origin";

export default defineConfig(({ command }) => {
  const isDev = command === "serve";
  const siteOrigin = process.env.KROPKI_SITE_URL
    ? validateSiteOrigin(process.env.KROPKI_SITE_URL)
    : "";
  const electronDefines = {
    __KROPKI_SITE_ORIGIN__: JSON.stringify(siteOrigin),
    __KROPKI_IS_DEV__: JSON.stringify(isDev),
  };

  return {
    define: electronDefines,
    build: {
      rollupOptions: {
        input: path.join(__dirname, "electron/__no-renderer.ts"),
      },
    },
    plugins: [
      electron({
        main: {
          entry: "electron/main.ts",
          vite: {
            define: electronDefines,
          },
        },
        preload: {
          input: path.join(__dirname, "electron/preload.ts"),
          vite: {
            define: electronDefines,
          },
        },
      }),
    ],
    server: {
      port: ports.desktop,
      strictPort: true,
      allowedHosts: true,
    },
  };
});
