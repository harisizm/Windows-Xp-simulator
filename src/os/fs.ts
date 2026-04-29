import Dexie, { type EntityTable } from 'dexie';

export interface FileEntity {
  id?: number;
  name: string;
  type: 'file' | 'folder';
  content?: string;
  parentId: number; // 0 for root
}

const db = new Dexie('WindowsXpSimulatorFS') as Dexie & {
  files: EntityTable<FileEntity, 'id'>;
};

db.version(1).stores({
  files: '++id, name, type, parentId'
});

export const initFs = async () => {
  const count = await db.files.count();
  if (count === 0) {
    // Top-level Drives
    const cDriveId = await db.files.add({ name: 'Local Disk (C:)', type: 'folder', parentId: 0 });
    const dDriveId = await db.files.add({ name: 'Local Disk (D:)', type: 'folder', parentId: 0 });

    // C: contents
    const winId = await db.files.add({ name: 'Windows', type: 'folder', parentId: cDriveId as number });
    const dsId = await db.files.add({ name: 'Documents and Settings', type: 'folder', parentId: cDriveId as number });
    
    // User 'haris' folders
    const harisId = await db.files.add({ name: 'haris', type: 'folder', parentId: dsId as number });
    await db.files.add({ name: 'Desktop', type: 'folder', parentId: harisId as number });
    await db.files.add({ name: 'My Documents', type: 'folder', parentId: harisId as number });
    await db.files.add({ name: 'My Music', type: 'folder', parentId: harisId as number });
    await db.files.add({ name: 'My Pictures', type: 'folder', parentId: harisId as number });

    // D: contents
    await db.files.add({ name: 'Backups', type: 'folder', parentId: dDriveId as number });
    await db.files.add({ name: 'Recycle Bin', type: 'folder', parentId: 0 }); // Special root level for recycle bin logic
  }
};

export const activityLog: { time: string; message: string }[] = [];

const logAction = (message: string) => {
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  activityLog.unshift({ time, message });
  if (activityLog.length > 50) activityLog.pop();
  // Dispatch a custom event to notify listeners (UI components)
  window.dispatchEvent(new CustomEvent('fs-activity', { detail: { time, message } }));
};

export const fsApi = {
  getFilesByParentId: (parentId: number) => {
    return db.files.where('parentId').equals(parentId).toArray();
  },
  createFolder: async (name: string, parentId: number) => {
    const id = await db.files.add({ name, type: 'folder', parentId });
    logAction(`Folder created: ${name}`);
    return id;
  },
  createFile: async (name: string, parentId: number, content: string = '') => {
    const id = await db.files.add({ name, type: 'file', parentId, content });
    logAction(`File created: ${name}`);
    return id;
  },
  deleteFile: async (id: number) => {
    const file = await db.files.get(id);
    await db.files.delete(id);
    if (file) logAction(`Deleted: ${file.name}`);
  },
  getFile: (id: number) => {
    return db.files.get(id);
  },
  updateFile: async (id: number, content: string) => {
    const file = await db.files.get(id);
    await db.files.update(id, { content });
    if (file) logAction(`File updated: ${file.name}`);
  },
  getFolderByPath: async (path: string) => {
    const parts = path.split('/').filter(Boolean);
    let currentParentId = 0;
    let lastFolder: FileEntity | undefined;

    for (const part of parts) {
      const folder: FileEntity | undefined = await db.files
        .where({ name: part, parentId: currentParentId, type: 'folder' })
        .first();
      if (!folder) return null;
      currentParentId = folder.id!;
      lastFolder = folder;
    }
    return lastFolder;
  }
};

export default db;
