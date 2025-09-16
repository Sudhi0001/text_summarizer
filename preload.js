const { contextBridge, ipcRenderer } = require('electron');

// ✅ Expose APIs safely to the frontend
contextBridge.exposeInMainWorld('electronAPI', {
  summarizeFile: (data) => ipcRenderer.invoke('summarize-file', data),
  saveSummary: (content) => ipcRenderer.invoke('save-summary', content)
});
