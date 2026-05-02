import Dexie, { type EntityTable } from 'dexie';

export interface FileEntity {
  id?: number;
  name: string;
  type: 'file' | 'folder';
  content?: string;
  parentId: number; // 0 for root
}

export const db = new Dexie('WindowsXpSimulatorFS') as Dexie & {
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
    await db.files.add({ name: 'Windows', type: 'folder', parentId: cDriveId as number });
    const dsId = await db.files.add({ name: 'Documents and Settings', type: 'folder', parentId: cDriveId as number });
    
    // User 'haris' folders
    const harisId = await db.files.add({ name: 'haris', type: 'folder', parentId: dsId as number });
    await db.files.add({ name: 'Desktop', type: 'folder', parentId: harisId as number });
    await db.files.add({ name: 'My Documents', type: 'folder', parentId: harisId as number });
    await db.files.add({ name: 'My Music', type: 'folder', parentId: harisId as number });
    await db.files.add({ name: 'My Pictures', type: 'folder', parentId: harisId as number });
    await db.files.add({ name: 'My Videos', type: 'folder', parentId: harisId as number });

    // D: contents
    await db.files.add({ name: 'Backups', type: 'folder', parentId: dDriveId as number });
    await db.files.add({ name: 'Recycle Bin', type: 'folder', parentId: 0 }); // Special root level for recycle bin logic
  } else {
    const recycleBin = await db.files.where({ name: 'Recycle Bin', type: 'folder', parentId: 0 }).first();
    if (!recycleBin) {
      await db.files.add({ name: 'Recycle Bin', type: 'folder', parentId: 0 });
    }
    const haris = await db.files.where({ name: 'haris', type: 'folder' }).first();
    if (haris && haris.id) {
      const subFolders = ['Desktop', 'My Documents', 'My Music', 'My Pictures', 'My Videos'];
      for (const sf of subFolders) {
        const exists = await db.files.where({ name: sf, type: 'folder', parentId: haris.id }).first();
        if (!exists) {
          await db.files.add({ name: sf, type: 'folder', parentId: haris.id });
        }
      }
    }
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
  moveToRecycleBin: async (id: number) => {
    const recycleBin = await db.files.where({ name: 'Recycle Bin', type: 'folder', parentId: 0 }).first();
    if (recycleBin && recycleBin.id) {
      if (id === recycleBin.id) return;
      await db.files.update(id, { parentId: recycleBin.id });
      logAction(`Moved to Recycle Bin`);
    } else {
      await db.files.delete(id);
    }
  },
  emptyRecycleBin: async () => {
    const recycleBin = await db.files.where({ name: 'Recycle Bin', type: 'folder', parentId: 0 }).first();
    if (recycleBin && recycleBin.id) {
      const deletedFiles = await db.files.where({ parentId: recycleBin.id }).toArray();
      for (const f of deletedFiles) {
        if (f.id) await db.files.delete(f.id);
      }
      logAction(`Recycle Bin Emptied`);
    }
  },
  getFile: (id: number) => {
    return db.files.get(id);
  },
  updateFile: async (id: number, content: string) => {
    const file = await db.files.get(id);
    await db.files.update(id, { content });
    if (file) logAction(`File updated: ${file.name}`);
  },
  getDesktopFolderId: async () => {
    const haris = await db.files.where({ name: 'haris', type: 'folder' }).first();
    if (haris && haris.id) {
      const desktop = await db.files.where({ name: 'Desktop', type: 'folder', parentId: haris.id }).first();
      return desktop?.id || 0;
    }
    const fallback = await db.files.where({ name: 'Desktop', type: 'folder' }).first();
    return fallback?.id || 0;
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
