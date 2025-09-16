const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { validateFileType, extractText, fakeSummary } = require('./summarize');

// 🔧 Create main window
function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });

  win.loadFile('index.html');
}

// ✅ Handle summarize logic
ipcMain.handle('summarize-file', async (event, data) => {
  const { filePath, model, level, mode } = data;

  if (!filePath) {
    return { error: 'No file selected.' };
  }

  const validity = validateFileType(filePath);
  if (validity === 'invalid') return { error: 'Invalid file format' };
  if (validity === 'exception') return { error: 'Cannot process this file type (Excel/Image)' };

  try {
    const text = await extractText(filePath);

    if (mode === 'offline') {
      const summary = fakeSummary(text, level);
      return { summary };
    } else {
      // Stubbed online mode (can replace with OpenAI or Hugging Face later)
      const summary = `[${model.toUpperCase()} - ${level}] ${fakeSummary(text, level)}`;
      return { summary };
    }
  } catch (err) {
    return { error: 'Summarization failed: ' + err.message };
  }
});

// ✅ Save summary to file
ipcMain.handle('save-summary', async (event, content) => {
  const { filePath } = await dialog.showSaveDialog({
    defaultPath: 'summary.txt'
  });

  if (filePath) {
    fs.writeFileSync(filePath, content, 'utf-8');
    return { success: true };
  }
  return { success: false };
});

app.whenReady().then(() => {
  createWindow();

  // ✅ Enable auto-launch at startup (optional)
  app.setLoginItemSettings({
    openAtLogin: true,
    path: app.getPath('exe'),
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
