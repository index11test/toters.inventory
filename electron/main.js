const { app, BrowserWindow, ipcMain, Menu } = require('electron')
const path = require('path')
const db = require('./db')

const isDev = process.env.NODE_ENV === 'development'

function createWindow() {
  const win = new BrowserWindow({
    width: 1320,
    height: 840,
    minWidth: 980,
    minHeight: 620,
    backgroundColor: '#020617',
    title: 'Inventory Manager',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
    },
  })

  win.once('ready-to-show', () => win.show())

  if (isDev) {
    win.loadURL('http://localhost:5173')
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }
}

function registerIpc() {
  ipcMain.handle('inventory:list', () => db.listItems())
  ipcMain.handle('inventory:create', (_e, item) => db.createItem(item))
  ipcMain.handle('inventory:update', (_e, id, patch) => db.updateItem(id, patch))
  ipcMain.handle('inventory:delete', (_e, id) => db.deleteItem(id))
  ipcMain.handle('inventory:adjust', (_e, id, delta) => db.adjustQuantity(id, delta))
  ipcMain.handle('inventory:dbPath', () => db.dbPath())
}

app.whenReady().then(() => {
  db.init()
  registerIpc()
  if (!isDev) Menu.setApplicationMenu(null)
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', () => {
  try { db.close() } catch {}
})
