const DB_NAME = 'briefready_db'
const DB_VERSION = 1
const STORE_NAME = 'projects'

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not available in this browser.'))
      return
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = (event) => {
      const db = event.target.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        store.createIndex('updatedAt', 'updatedAt', { unique: false })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(request.error || new Error('Could not open local browser database.'))
  })
}

export function createProjectId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `br-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export async function listProjects() {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const request = store.getAll()

    request.onsuccess = () => {
      const items = Array.isArray(request.result) ? request.result : []
      items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      resolve(items)
    }
    request.onerror = () =>
      reject(request.error || new Error('Failed to load local history.'))
    tx.oncomplete = () => db.close()
  })
}

export async function getProject(id) {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const request = store.get(id)

    request.onsuccess = () => resolve(request.result || null)
    request.onerror = () =>
      reject(request.error || new Error('Failed to open saved project.'))
    tx.oncomplete = () => db.close()
  })
}

export async function saveProject(project) {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const record = {
      ...project,
      updatedAt: project.updatedAt || new Date().toISOString(),
    }
    const request = store.put(record)

    request.onsuccess = () => resolve(record)
    request.onerror = () =>
      reject(
        request.error ||
          new Error('Could not save project to local browser storage.')
      )
    tx.oncomplete = () => db.close()
  })
}

export async function deleteProject(id) {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const request = store.delete(id)

    request.onsuccess = () => resolve(true)
    request.onerror = () =>
      reject(request.error || new Error('Could not delete project from local history.'))
    tx.oncomplete = () => db.close()
  })
}

export async function clearAllProjects() {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const request = store.clear()

    request.onsuccess = () => resolve(true)
    request.onerror = () =>
      reject(request.error || new Error('Could not clear local history.'))
    tx.oncomplete = () => db.close()
  })
}
