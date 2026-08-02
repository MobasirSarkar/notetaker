import { useState, useEffect } from 'react';
import { CloudUpload, CloudDownload, Save } from 'lucide-react';
import { toast } from 'sonner';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { db } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ConfirmDialog } from '@/components/ConfirmDialog';

export default function Settings() {
  const [endpoint, setEndpoint] = useState('');
  const [bucket, setBucket] = useState('');
  const [accessKey, setAccessKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [showRestoreAlert, setShowRestoreAlert] = useState(false);

  useEffect(() => {
    const creds = localStorage.getItem('s3_creds');
    if (creds) {
      try {
        const parsed = JSON.parse(creds);
        setEndpoint(parsed.endpoint || '');
        setBucket(parsed.bucket || '');
        setAccessKey(parsed.accessKey || '');
        setSecretKey(parsed.secretKey || '');
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const handleSaveConfig = () => {
    localStorage.setItem('s3_creds', JSON.stringify({
      endpoint,
      bucket,
      accessKey,
      secretKey
    }));
    toast.success('Credentials saved locally');
  };

  const getS3Client = () => {
    if (!endpoint || !bucket || !accessKey || !secretKey) {
      toast.error('Please fill in all S3 configuration fields');
      return null;
    }
    
    // Auto-detect region from endpoint or default to auto (for cloudflare r2)
    let region = 'auto';
    if (endpoint.includes('amazonaws.com')) {
      const match = endpoint.match(/s3\.([a-z0-9-]+)\.amazonaws\.com/);
      if (match) region = match[1];
    }

    return new S3Client({
      region,
      endpoint: endpoint.startsWith('http') ? endpoint : `https://${endpoint}`,
      credentials: {
        accessKeyId: accessKey,
        secretAccessKey: secretKey,
      }
    });
  };

  const handleBackup = async () => {
    const client = getS3Client();
    if (!client) return;

    setIsSyncing(true);
    try {
      const notes = await db.notes.toArray();
      const templates = await db.templates.toArray();
      const snapshot = JSON.stringify({ notes, templates });

      const command = new PutObjectCommand({
        Bucket: bucket,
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
    }
  };

  const handleRestore = async () => {
    setShowRestoreAlert(true);
  };

  const confirmRestore = async () => {
    const client = getS3Client();
    if (!client) {
      setShowRestoreAlert(false);
      return;
    }

    setIsSyncing(true);
    try {
      const command = new GetObjectCommand({
        Bucket: bucket,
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
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Restore failed');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-muted/20">
      <ConfirmDialog
        open={showRestoreAlert}
        onOpenChange={setShowRestoreAlert}
        title="Restore from Cloud?"
        description={<>This will <strong>OVERWRITE</strong> all local notes and templates with the snapshot from your cloud backup. This action cannot be undone.</>}
        onConfirm={confirmRestore}
        confirmText="Proceed and Overwrite"
        destructive
      />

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

            <Button onClick={handleSaveConfig} className="w-full mt-2" variant="secondary">
              <Save className="w-4 h-4 mr-2" /> Save Config Locally
            </Button>
          </div>
        </div>

        <div className="bg-card p-4 rounded-xl border shadow-sm space-y-4">
          <h2 className="text-lg font-semibold">Manual Sync</h2>
          <div className="flex gap-3">
            <Button 
              onClick={handleBackup} 
              disabled={isSyncing}
              className="flex-1 flex flex-col h-auto py-4"
            >
              <CloudUpload className="w-6 h-6 mb-2" />
              <span>Backup</span>
            </Button>
            
            <Button 
              onClick={handleRestore} 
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