import { ipcRenderer, contextBridge } from "electron";
import { createManagedAuthBridge } from "@runablehq/managed-auth/desktop/preload";

const DEV_ORIGIN = "http://localhost:4200";
const trustedOrigin = location.origin === DEV_ORIGIN ? DEV_ORIGIN : __KROPKI_SITE_ORIGIN__;

function assertTrustedOrigin() {
  if (location.origin !== trustedOrigin) {
    throw new Error("Preload access rejected: page origin is not trusted.");
  }
}

assertTrustedOrigin();

const managedAuth = createManagedAuthBridge();

function invoke(channel: string, ...args: unknown[]) {
  assertTrustedOrigin();
  return ipcRenderer.invoke(channel, ...args);
}

contextBridge.exposeInMainWorld("managedAuth", {
  openExternal: (url: string) => {
    assertTrustedOrigin();
    return managedAuth.openExternal(url);
  },
  onDeepLink: (callback: (url: string) => void) => {
    assertTrustedOrigin();
    return managedAuth.onDeepLink(callback);
  },
  getRedirectTarget: managedAuth.getRedirectTarget,
});

contextBridge.exposeInMainWorld("electronAPI", {
  platform: process.platform,
  showOpenDialog: (opts: Electron.OpenDialogOptions) => invoke("dialog:open", opts),
  showSaveDialog: (opts: Electron.SaveDialogOptions) => invoke("dialog:save", opts),
  readFile: (filePath: string) => invoke("fs:read", filePath),
  writeFile: (filePath: string, data: string) => invoke("fs:write", filePath, data),
  openExternal: (url: string) => {
    assertTrustedOrigin();
    return managedAuth.openExternal(url);
  },
  showNotification: (title: string, body: string) =>
    invoke("notification:show", title, body),
  minimize: () => invoke("window:minimize"),
  maximize: () => invoke("window:maximize"),
  close: () => invoke("window:close"),
  onDeepLink: (callback: (url: string) => void) => {
    assertTrustedOrigin();
    return managedAuth.onDeepLink(callback);
  },
});
