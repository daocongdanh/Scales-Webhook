const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const watcher = require('./src/watcher');
const scaleWebhook = require('./src/services/webhook/scaleWebhook');

let mainWindow = null;
let webhookUrl = '';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 560,
    height: 380,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  mainWindow.loadFile(path.join(__dirname, 'src', 'renderer', 'index.html'));
  mainWindow.on('closed', () => { mainWindow = null; });
}

function sendToRenderer(channel, data) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, data);
  }
}

function onWatchTrigger(scaleDataStr, imagePath) {
  const payload = {
    fileLastLine: scaleDataStr,
    newImagePath: imagePath,
    time: new Date().toISOString(),
  };

  scaleWebhook.sendScaleReading(webhookUrl, scaleDataStr, imagePath).then((result) => {
    sendToRenderer('webhook-result', { payload, result, url: webhookUrl });
  });
}

ipcMain.handle('start-watch', (_, { filePath, folderPath, webhookUrl: url }) => {
  watcher.stopWatching();
  webhookUrl = (url || '').trim();

  if (!filePath.trim() || !folderPath.trim()) {
    return { ok: false, message: 'Vui lòng nhập đủ đường dẫn file và folder.' };
  }

  const normFile = path.normalize(filePath.trim());
  const normFolder = path.normalize(folderPath.trim());

  if (!fs.existsSync(normFile)) {
    return { ok: false, message: 'File không tồn tại: ' + normFile };
  }
  if (!fs.existsSync(normFolder) || !fs.statSync(normFolder).isDirectory()) {
    return { ok: false, message: 'Folder không tồn tại hoặc không phải thư mục: ' + normFolder };
  }

  try {
    watcher.startWatching(normFile, normFolder, onWatchTrigger);
    return { ok: true, message: 'Đang lắng nghe file và folder.' };
  } catch (err) {
    watcher.stopWatching();
    return { ok: false, message: 'Lỗi: ' + (err.message || String(err)) };
  }
});

ipcMain.handle('stop-watch', () => {
  watcher.stopWatching();
  return { ok: true };
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  watcher.stopWatching();
  app.quit();
});
