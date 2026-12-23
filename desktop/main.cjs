// DRAZON JOURNAL Windows desktop launcher
const { app, BrowserWindow, shell } = require("electron");
const path = require("path");

const APP_URL = "https://drazon-journal-web.drazontrading-e52.workers.dev";
const APP_ICON = path.join(__dirname, "icon.ico");

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 900,
    minHeight: 640,
    title: "DRAZON JOURNAL",
    icon: APP_ICON,
    backgroundColor: "#080808",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.webContents.on("did-fail-load", (_event, errorCode, _description, validatedURL, isMainFrame) => {
    if (isMainFrame && errorCode !== -3 && validatedURL.startsWith(APP_URL)) {
      win.loadFile(path.join(__dirname, "offline.html"));
    }
  });
  win.loadURL(APP_URL + "/");
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://") || url.startsWith("http://")) shell.openExternal(url);
    return { action: "deny" };
  });
}

app.whenReady().then(() => {
  app.setAppUserModelId("com.drazontrading.journal");
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
