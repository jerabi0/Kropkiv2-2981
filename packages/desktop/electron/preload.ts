import { ipcRenderer, contextBridge } from "electron";
import { createManagedAuthBridge } from "@runablehq/managed-auth/desktop/preload";

const trustedOrigin = __KROPKI_IS_DEV__
  ? "http://localhost:4200"
  : __KROPKI_SITE_ORIGIN__;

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
