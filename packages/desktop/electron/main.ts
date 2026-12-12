import { app, BrowserWindow, session } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createManagedDeepLinks } from "@runablehq/managed-auth/desktop/main";
import { registerIpcHandlers } from "./ipc";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const isDev = !app.isPackaged;
const WEB_DEV_URL = "http://localhost:4200";
const SITE_URL = isDev ? WEB_DEV_URL : __KROPKI_SITE_ORIGIN__;
const SITE_ORIGIN = new URL(SITE_URL).origin;

function isAllowedSiteUrl(value: string) {
  try {
    return new URL(value).origin === SITE_ORIGIN;
  } catch {
    return false;
  }
}

let win: BrowserWindow | null = null;
const getWindow = () => win;

const deepLinks = createManagedDeepLinks({
  applicationId: process.env.APPLICATION_ID ?? "kropki-ii6hw6w",
  getWindow,
});

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.mjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.webContents.on("will-navigate", (event, url) => {
    if (!isAllowedSiteUrl(url)) event.preventDefault();
  });
  win.webContents.on("will-redirect", (event, url) => {
    if (!isAllowedSiteUrl(url)) event.preventDefault();
  });
  win.webContents.setWindowOpenHandler(({ url }) => ({
    action: isAllowedSiteUrl(url) ? "allow" : "deny",
  }));

  void win.loadURL(SITE_URL);
}

registerIpcHandlers(getWindow, SITE_ORIGIN);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
    win = null;
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

if (app.requestSingleInstanceLock()) {
  app.on("second-instance", (_event, argv) => deepLinks.handleArgv(argv));
  app.whenReady().then(() => {
    const isTrustedClipboardRequest = (
      webContents: Electron.WebContents | null,
      permission: string,
      requestingUrl: string,
    ) =>
      permission === "clipboard-sanitized-write" &&
      webContents !== null &&
      isAllowedSiteUrl(webContents.getURL()) &&
      isAllowedSiteUrl(requestingUrl);

    session.defaultSession.setPermissionRequestHandler(
      (webContents, permission, callback, details) => {
        callback(
          isTrustedClipboardRequest(
            webContents,
            permission,
            details.requestingUrl,
          ),
        );
      },
    );
    session.defaultSession.setPermissionCheckHandler(
      (webContents, permission, requestingOrigin) =>
        isTrustedClipboardRequest(
          webContents,
          permission,
          requestingOrigin,
        ),
    );

    createWindow();
    deepLinks.handleArgv(process.argv);
  });
} else {
  app.quit();
}
