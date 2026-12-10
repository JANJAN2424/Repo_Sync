const { app, BrowserWindow, dialog } = require("electron");
const http = require("node:http");
const path = require("node:path");

const PORT = "32137";
const HOST = "127.0.0.1";
let mainWindow;

function waitForServer(url, attempts = 60) {
  return new Promise((resolve, reject) => {
    const check = (remaining) => {
      const request = http.get(url, (response) => {
        response.resume();
        resolve();
      });
      request.on("error", () => {
        if (remaining <= 1) {
          reject(new Error("RepoSync server did not start in time."));
          return;
        }
        setTimeout(() => check(remaining - 1), 1000);
      });
      request.setTimeout(1500, () => request.destroy());
    };
    check(attempts);
  });
}

async function launchRepoSync() {
  const serverPath = app.isPackaged
    ? path.join(process.resourcesPath, "standalone", "server.js")
    : path.join(__dirname, "..", ".next", "standalone", "server.js");

  process.env.NODE_ENV = "production";
  process.env.PORT = PORT;
  process.env.HOSTNAME = HOST;
  require(serverPath);

  await waitForServer(`http://${HOST}:${PORT}`);
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 900,
    minHeight: 640,
    title: "RepoSync",
    backgroundColor: "#090b10",
    webPreferences: { contextIsolation: true, nodeIntegration: false },
  });
  await mainWindow.loadURL(`http://${HOST}:${PORT}`);
}

app.whenReady().then(() => {
  launchRepoSync().catch((error) => {
    dialog.showErrorBox("RepoSync could not start", error.message);
    app.quit();
  });
});

app.on("window-all-closed", () => app.quit());
