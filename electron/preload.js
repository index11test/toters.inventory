const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('inventory', {
  list: () => ipcRenderer.invoke('inventory:list'),
  create: (item) => ipcRenderer.invoke('inventory:create', item),
  update: (id, patch) => ipcRenderer.invoke('inventory:update', id, patch),
  delete: (id) => ipcRenderer.invoke('inventory:delete', id),
  adjust: (id, delta) => ipcRenderer.invoke('inventory:adjust', id, delta),
  dbPath: () => ipcRenderer.invoke('inventory:dbPath'),
})
