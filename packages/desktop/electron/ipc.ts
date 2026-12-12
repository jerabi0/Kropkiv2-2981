import {
  ipcMain,
  dialog,
  Notification,
  type BrowserWindow,
  type IpcMainInvokeEvent,
} from "electron";
import fs from "node:fs/promises";

function assertTrustedSender(event: IpcMainInvokeEvent, trustedOrigin: string) {
  const frame = event.senderFrame;
  if (!frame || frame !== event.sender.mainFrame) {
    throw new Error("IPC request rejected: sender frame is not trusted.");
  }

  try {
    if (new URL(frame.url).origin === trustedOrigin) return;
  } catch {
    // Reject malformed sender URLs below.
  }

  throw new Error("IPC request rejected: sender origin is not trusted.");
}

export function registerIpcHandlers(
  getWindow: () => BrowserWindow | null,
  trustedOrigin: string,
) {
  ipcMain.handle("dialog:open", async (event, opts) => {
    assertTrustedSender(event, trustedOrigin);
    const result = await dialog.showOpenDialog(opts);
    return result.canceled ? [] : result.filePaths;
  });

  ipcMain.handle("dialog:save", async (event, opts) => {
    assertTrustedSender(event, trustedOrigin);
    const result = await dialog.showSaveDialog(opts);
    return result.canceled ? null : result.filePath;
  });

  ipcMain.handle("fs:read", async (event, filePath: string) => {
    assertTrustedSender(event, trustedOrigin);
    return fs.readFile(filePath, "utf-8");
  });

  ipcMain.handle("fs:write", async (event, filePath: string, data: string) => {
    assertTrustedSender(event, trustedOrigin);
    await fs.writeFile(filePath, data, "utf-8");
  });

  ipcMain.handle("notification:show", (event, title: string, body: string) => {
    assertTrustedSender(event, trustedOrigin);
    new Notification({ title, body }).show();
  });

  ipcMain.handle("window:minimize", (event) => {
    assertTrustedSender(event, trustedOrigin);
    getWindow()?.minimize();
  });
  ipcMain.handle("window:maximize", (event) => {
    assertTrustedSender(event, trustedOrigin);
    const win = getWindow();
    if (win?.isMaximized()) {
      win.unmaximize();
    } else {
      win?.maximize();
    }
  });
  ipcMain.handle("window:close", (event) => {
    assertTrustedSender(event, trustedOrigin);
    getWindow()?.close();
  });
}
