const Database = require('better-sqlite3')
const path = require('path')
const fs = require('fs')
const { app } = require('electron')

const CATEGORIES = ['Access Point', 'CCTV', 'Charger', 'Hard', 'HDMI']

let database = null
let dbFile = null

function init() {
  const dir = app.getPath('userData')
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  dbFile = path.join(dir, 'inventory.sqlite')

  database = new Database(dbFile)
  database.pragma('journal_mode = WAL')
  database.pragma('foreign_keys = ON')

  database.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      itemName        TEXT    NOT NULL,
      model           TEXT,
      currentQuantity INTEGER NOT NULL DEFAULT 0 CHECK (currentQuantity >= 0),
      category        TEXT    NOT NULL CHECK (category IN ('Access Point','CCTV','Charger','Hard','HDMI')),
      createdAt       TEXT    NOT NULL DEFAULT (datetime('now')),
      updatedAt       TEXT    NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_items_category ON items(category);
    CREATE INDEX IF NOT EXISTS idx_items_name     ON items(itemName);
  `)

  const { count } = database.prepare('SELECT COUNT(*) AS count FROM items').get()
  if (count === 0) seed()
}

function seed() {
  const insert = database.prepare(
    'INSERT INTO items (itemName, model, currentQuantity, category) VALUES (?, ?, ?, ?)'
  )
  const rows = [
    ['AP Uni-Fi',                       'U6-Lite',          8,  'Access Point'],
    ['AP TP-Link Deco',                 'Deco M5',          2,  'Access Point'],
    ['IP Camera Hikvision outdoor 8M',  'DS-2CD1083G2-LIU', 5,  'CCTV'],
    ['IP Camera Hikvision dome 4M',     'DS-2CD1143G0-I',   0,  'CCTV'],
    ['Lenovo charger 65W',              'Type-C',           12, 'Charger'],
    ['HP charger 90W',                  'Barrel',           1,  'Charger'],
    ['Seagate HDD 1TB',                 'ST1000DM010',      4,  'Hard'],
    ['Kingston SSD 480GB',              'A400',             2,  'Hard'],
    ['HDMI Cable 2m',                   'v2.0',             15, 'HDMI'],
    ['HDMI Cable 5m',                   'v2.1',             0,  'HDMI'],
  ]
  const tx = database.transaction(items => items.forEach(r => insert.run(...r)))
  tx(rows)
}

function validateCategory(category) {
  if (!CATEGORIES.includes(category)) {
    throw new Error(`Invalid category: ${category}`)
  }
}

function listItems() {
  return database.prepare('SELECT * FROM items ORDER BY category, itemName').all()
}

function getItem(id) {
  return database.prepare('SELECT * FROM items WHERE id = ?').get(id)
}

function createItem({ itemName, model, currentQuantity, category }) {
  if (!itemName || !String(itemName).trim()) throw new Error('itemName is required')
  validateCategory(category)
  const qty = Math.max(0, parseInt(currentQuantity, 10) || 0)
  const info = database
    .prepare('INSERT INTO items (itemName, model, currentQuantity, category) VALUES (?, ?, ?, ?)')
    .run(String(itemName).trim(), String(model || '').trim(), qty, category)
  return getItem(info.lastInsertRowid)
}

function updateItem(id, patch) {
  const existing = getItem(id)
  if (!existing) throw new Error('Item not found')
  const next = { ...existing, ...patch }
  if (!next.itemName || !String(next.itemName).trim()) throw new Error('itemName is required')
  validateCategory(next.category)
  const qty = Math.max(0, parseInt(next.currentQuantity, 10) || 0)
  database
    .prepare(`UPDATE items
              SET itemName = ?, model = ?, currentQuantity = ?, category = ?, updatedAt = datetime('now')
              WHERE id = ?`)
    .run(String(next.itemName).trim(), String(next.model || '').trim(), qty, next.category, id)
  return getItem(id)
}

function deleteItem(id) {
  const info = database.prepare('DELETE FROM items WHERE id = ?').run(id)
  return info.changes > 0
}

function adjustQuantity(id, delta) {
  const existing = getItem(id)
  if (!existing) throw new Error('Item not found')
  const next = Math.max(0, existing.currentQuantity + Number(delta))
  database
    .prepare(`UPDATE items SET currentQuantity = ?, updatedAt = datetime('now') WHERE id = ?`)
    .run(next, id)
  return getItem(id)
}

function dbPath() {
  return dbFile
}

function close() {
  if (database) database.close()
}

module.exports = {
  init,
  listItems,
  createItem,
  updateItem,
  deleteItem,
  adjustQuantity,
  dbPath,
  close,
}
