import { create } from 'zustand';
import { encryptConfig, decryptConfig } from '@/lib/crypto';
import { getS3ClientFromConfig } from '@/lib/s3';
import { PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { db } from '@/lib/db';

interface SyncState {
  hasSavedCreds: boolean;
  isSyncing: boolean;
  promptPasswordFor: 'backup' | 'restore' | null;
  syncPassword: string;
  showRestoreAlert: boolean;
  
  checkHasCreds: () => void;
  setPromptPasswordFor: (action: 'backup' | 'restore' | null) => void;
  setSyncPassword: (pw: string) => void;
  setShowRestoreAlert: (show: boolean) => void;
  
  saveCredentials: (config: Record<string, string>, password: string) => Promise<void>;
  executeSync: () => Promise<void>;
}

export const useSyncStore = create<SyncState>((set, get) => ({
  hasSavedCreds: false,
  isSyncing: false,
  promptPasswordFor: null,
  syncPassword: '',
  showRestoreAlert: false,

  checkHasCreds: () => {
    set({ hasSavedCreds: !!localStorage.getItem('s3_creds') });
  },

  setPromptPasswordFor: (action) => set({ promptPasswordFor: action }),
  setSyncPassword: (pw) => set({ syncPassword: pw }),
  setShowRestoreAlert: (show) => set({ showRestoreAlert: show }),

  saveCredentials: async (config, password) => {
    const payload = await encryptConfig(password, config);
    localStorage.setItem('s3_creds', payload);
    set({ hasSavedCreds: true });
  },

  executeSync: async () => {
    const { promptPasswordFor, syncPassword } = get();
    if (!promptPasswordFor) return;
    if (!syncPassword) throw new Error("Master Password is required.");

    set({ isSyncing: true });
    try {
      const creds = localStorage.getItem('s3_creds');
      if (!creds) throw new Error("No saved credentials found.");

      const config = await decryptConfig(syncPassword, creds);
      const client = getS3ClientFromConfig(config);
      if (!client) throw new Error("Invalid S3 configuration.");

      if (promptPasswordFor === 'backup') {
        const notes = await db.notes.toArray();
        const templates = await db.templates.toArray();
        const snapshot = JSON.stringify({ notes, templates });

        const command = new PutObjectCommand({
          Bucket: config.bucket as string,
          Key: 'notetaker-backup.json',
          Body: snapshot,
          ContentType: 'application/json',
        });
        await client.send(command);
      } else if (promptPasswordFor === 'restore') {
        const command = new GetObjectCommand({
          Bucket: config.bucket as string,
          Key: 'notetaker-backup.json',
        });
        const response = await client.send(command);
        const str = await response.Body?.transformToString();
        if (!str) throw new Error("Empty response from S3");

        const data = JSON.parse(str);
        await db.transaction('rw', db.notes, db.templates, async () => {
          await db.notes.clear();
          await db.templates.clear();
          if (data.notes?.length) await db.notes.bulkPut(data.notes);
          if (data.templates?.length) await db.templates.bulkPut(data.templates);
        });
      }
    } finally {
      // Always clean up state and wipe password from memory
      set({ 
        isSyncing: false, 
        promptPasswordFor: null, 
        syncPassword: '',
        showRestoreAlert: false 
      });
    }
  }
}));