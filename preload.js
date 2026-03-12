const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('scalesAPI', {
  startWatch: (filePath, folderPath, webhookUrl) =>
    ipcRenderer.invoke('start-watch', { filePath, folderPath, webhookUrl }),
  stopWatch: () => ipcRenderer.invoke('stop-watch'),
  onWebhookResult: (callback) => {
    ipcRenderer.on('webhook-result', (_, data) => callback(data));
  },
});
