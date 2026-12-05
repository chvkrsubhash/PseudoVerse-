import type { ComplexityReport, LabLanguage } from './types';

const DB_NAME = 'pseudoverse_complexity_lab';
const DB_VERSION = 1;
const STORE_REPORTS = 'reports';
const STORE_SNIPPETS = 'snippets';

export interface SavedSnippet {
  id: string;
  name: string;
  language: LabLanguage;
  code: string;
  updatedAt: string;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_REPORTS)) {
        db.createObjectStore(STORE_REPORTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SNIPPETS)) {
        db.createObjectStore(STORE_SNIPPETS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function saveReportToHistory(report: ComplexityReport): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_REPORTS, 'readwrite');
      tx.objectStore(STORE_REPORTS).put(report);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful fallback if IndexedDB is blocked
  }
}

export async function loadReportHistory(): Promise<ComplexityReport[]> {
  try {
    const db = await openDb();
    return await new Promise<ComplexityReport[]>((resolve, reject) => {
      const tx = db.transaction(STORE_REPORTS, 'readonly');
      const req = tx.objectStore(STORE_REPORTS).getAll();
      req.onsuccess = () => {
        const items = (req.result as ComplexityReport[]) ?? [];
        items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        resolve(items.slice(0, 30));
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveSnippet(snippet: SavedSnippet): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SNIPPETS, 'readwrite');
      tx.objectStore(STORE_SNIPPETS).put(snippet);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful fallback
  }
}

export async function loadSnippets(): Promise<SavedSnippet[]> {
  try {
    const db = await openDb();
    return await new Promise<SavedSnippet[]>((resolve, reject) => {
      const tx = db.transaction(STORE_SNIPPETS, 'readonly');
      const req = tx.objectStore(STORE_SNIPPETS).getAll();
      req.onsuccess = () => {
        const items = (req.result as SavedSnippet[]) ?? [];
        items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        resolve(items.slice(0, 20));
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

