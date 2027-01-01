const DB_NAME = 'rastreapisos_contracts_vault_v1';
const DB_VERSION = 1;
const STORE_NAME = 'blobs';

interface StoredBlobEntry {
  id: string;
  blob: Blob;
  updatedAt: string;
}

function openVaultDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB no disponible en este entorno.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('No se pudo abrir el almacén de documentos.'));
  });
}

export async function saveVaultBlob(id: string, blob: Blob): Promise<void> {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put({
      id,
      blob,
      updatedAt: new Date().toISOString(),
    } satisfies StoredBlobEntry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('No se pudo guardar el archivo.'));
  });
}

export async function loadVaultBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openVaultDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => {
        const entry = req.result as StoredBlobEntry | undefined;
        resolve(entry?.blob ?? null);
      };
      req.onerror = () => reject(req.error ?? new Error('No se pudo leer el archivo.'));
    });
  } catch {
    return null;
  }
}

export async function deleteVaultBlob(id: string): Promise<void> {
  try {
    const db = await openVaultDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('No se pudo eliminar el archivo.'));
    });
  } catch {
    // Best-effort cleanup
  }
}
