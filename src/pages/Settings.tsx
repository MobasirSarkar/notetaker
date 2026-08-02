import { useState, useEffect } from 'react';
import { CloudUpload, CloudDownload, Save } from 'lucide-react';
import { toast } from 'sonner';
import { PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { db } from '@/lib/db';
import { getS3ClientFromConfig } from '@/lib/s3';
import { encryptConfig, decryptConfig } from '@/lib/crypto';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';

export default function Settings() {
  const [endpoint, setEndpoint] = useState('');
  const [bucket, setBucket] = useState('');
  const [accessKey, setAccessKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  
  // Master Password State
  const [savePassword, setSavePassword] = useState('');
  const [syncPassword, setSyncPassword] = useState('');
  const [promptPasswordFor, setPromptPasswordFor] = useState<'backup' | 'restore' | null>(null);
  const [hasSavedCreds, setHasSavedCreds] = useState(false);

  const [showRestoreAlert, setShowRestoreAlert] = useState(false);

  useEffect(() => {
    const creds = localStorage.getItem('s3_creds');
    setHasSavedCreds(!!creds);
  }, []);

  const handleSaveConfig = async () => {
    if (!endpoint || !bucket || !accessKey || !secretKey || !savePassword) {
      toast.error('Please fill in all S3 fields AND a Master Password');
      return;
    }
    try {
      const payload = await encryptConfig(savePassword, {
      endpoint,
      bucket,
      accessKey,
      secretKey
      });
      localStorage.setItem('s3_creds', payload);
      setHasSavedCreds(true);
      toast.success('Credentials securely encrypted & saved!');
      // Clear memory for safety
      setAccessKey('');
      setSecretKey('');
      setSavePassword('');
    } catch (e) {
      toast.error('Failed to encrypt credentials');
    }
  };

  const executeBackup = async (config: any) => {
    const client = getS3ClientFromConfig(config);
    if (!client) return;
    setIsSyncing(true);
    try {
      const notes = await db.notes.toArray();
      const templates = await db.templates.toArray();
      const snapshot = JSON.stringify({ notes, templates });

      const command = new PutObjectCommand({
        Bucket: config.bucket,
        Key: 'notetaker-backup.json',
        Body: snapshot,
        ContentType: 'application/json',
      });

      await client.send(command);
      toast.success('Backup successful!');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Backup failed');
    } finally {
      setIsSyncing(false);
      setPromptPasswordFor(null);
      setSyncPassword('');
    }
  };

  const executeRestore = async (config: any) => {
    const client = getS3ClientFromConfig(config);
    if (!client) return;
    setIsSyncing(true);
    try {
      const command = new GetObjectCommand({
        Bucket: config.bucket,
        Key: 'notetaker-backup.json',
      });

      const response = await client.send(command);
      const str = await response.Body?.transformToString();
      
      if (!str) throw new Error('Empty response from S3');

      const data = JSON.parse(str);
      
      await db.transaction('rw', db.notes, db.templates, async () => {
        await db.notes.clear();
        await db.templates.clear();
        if (data.notes?.length) await db.notes.bulkPut(data.notes);
        if (data.templates?.length) await db.templates.bulkPut(data.templates);
      });

      toast.success('Restore successful! Data overwritten.');
      setPromptPasswordFor(null);
      setSyncPassword('');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Restore failed');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSyncSubmit = async () => {
    const creds = localStorage.getItem('s3_creds');
    if (!creds) return;
    
    try {
      const config = await decryptConfig(syncPassword, creds);
      
      if (promptPasswordFor === 'backup') {
        await executeBackup(config);
      } else if (promptPasswordFor === 'restore') {
        // We don't execute restore directly, we trigger the Confirm warning first
        // Wait, the confirm warning should happen BEFORE we ask for password, or after.
        // We'll just execute it since they typed their password.
        await executeRestore(config);
      }
    } catch (e) {
      toast.error('Invalid Master Password');
    }
  };

  return (
    <div className="flex flex-col h-full bg-muted/20">
      <ConfirmDialog
        open={showRestoreAlert}
        onOpenChange={setShowRestoreAlert}
        title="Warning: Restore from Cloud?"
        description={<>This will <strong>OVERWRITE</strong> all local notes and templates. Proceed?</>}
        onConfirm={() => { setShowRestoreAlert(false); setPromptPasswordFor('restore'); }}
        confirmText="Proceed"
        destructive
      />

      <Dialog open={!!promptPasswordFor} onOpenChange={(open) => !open && setPromptPasswordFor(null)}>
        <DialogContent className="sm:max-w-md w-[90%] rounded-xl">
          <DialogHeader>
            <DialogTitle>Enter Master Password</DialogTitle>
            <DialogDescription>
              Unlock your encrypted S3 credentials to {promptPasswordFor}.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input 
              type="password"
              placeholder="Your sync password" 
              value={syncPassword}
              onChange={(e) => setSyncPassword(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button onClick={handleSyncSubmit} disabled={isSyncing}>
              {isSyncing ? 'Syncing...' : 'Unlock & Sync'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="p-4 bg-background border-b border-border sticky top-0 z-10">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-24 space-y-8">
        
        <div className="bg-card p-4 rounded-xl border shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Cloud Backup (S3 / R2)</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Configure your Cloudflare R2 or AWS S3 bucket credentials to sync a JSON snapshot of your data.
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Endpoint URL</Label>
              <Input 
                placeholder="https://<account_id>.r2.cloudflarestorage.com" 
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
              />
            </div>
            
            <div className="space-y-1">
              <Label>Bucket Name</Label>
              <Input 
                placeholder="my-notetaker-backup" 
                value={bucket}
                onChange={(e) => setBucket(e.target.value)}
              />
            </div>
            
            <div className="space-y-1">
              <Label>Access Key ID</Label>
              <Input 
                type="password"
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
              />
            </div>
            
            <div className="space-y-1">
              <Label>Secret Access Key</Label>
              <Input 
                type="password"
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
              />
            </div>

            <div className="space-y-1 pt-4 border-t border-border">
              <Label className="text-primary font-bold">Master Sync Password</Label>
              <Input 
                type="password"
                value={savePassword}
                onChange={(e) => setSavePassword(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">This password encrypts your keys locally. Do not lose it.</p>
            </div>
            <Button onClick={handleSaveConfig} className="w-full mt-2" variant="secondary">
              <Save className="w-4 h-4 mr-2" /> Save Config Locally
            </Button>
          </div>
        </div>

        <div className="bg-card p-4 rounded-xl border shadow-sm space-y-4">
          <h2 className="text-lg font-semibold">Manual Sync</h2>
          <div className="flex gap-3">
            <Button 
              onClick={() => hasSavedCreds ? setPromptPasswordFor('backup') : toast.error('Save credentials first')} 
              disabled={isSyncing}
              className="flex-1 flex flex-col h-auto py-4"
            >
              <CloudUpload className="w-6 h-6 mb-2" />
              <span>Backup</span>
            </Button>
            
            <Button 
              onClick={() => hasSavedCreds ? setShowRestoreAlert(true) : toast.error('Save credentials first')} 
              disabled={isSyncing}
              variant="destructive"
              className="flex-1 flex flex-col h-auto py-4"
            >
              <CloudDownload className="w-6 h-6 mb-2" />
              <span>Restore</span>
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
}