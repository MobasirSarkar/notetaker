import { useState, useEffect } from 'react';
import { CloudUpload, CloudDownload, Save } from 'lucide-react';
import { toast } from 'sonner';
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
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useSyncStore } from '@/stores/syncStore';

export default function Settings() {
  const [endpoint, setEndpoint] = useState('');
  const [bucket, setBucket] = useState('');
  const [accessKey, setAccessKey] = useState('');
  const [secretKey, setSecretKey] = useState('');
  const [savePassword, setSavePassword] = useState('');
  
  const { 
    hasSavedCreds, isSyncing, promptPasswordFor, syncPassword, showRestoreAlert,
    checkHasCreds, setPromptPasswordFor, setSyncPassword, setShowRestoreAlert,
    saveCredentials, executeSync
  } = useSyncStore();

  useEffect(() => {
    checkHasCreds();
  }, [checkHasCreds]);

  const handleSaveConfig = async () => {
    if (!endpoint || !bucket || !accessKey || !secretKey || !savePassword) {
      toast.error('Please fill in all S3 fields AND a Master Password');
      return;
    }
    try {
      await saveCredentials({ endpoint, bucket, accessKey, secretKey }, savePassword);
      toast.success('Credentials securely encrypted & saved!');
      setAccessKey('');
      setSecretKey('');
      setSavePassword('');
    } catch (e) {
      toast.error('Failed to encrypt credentials');
    }
  };

  const handleSyncSubmit = async () => {
    try {
      await executeSync();
      toast.success(`Sync complete!`);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Sync failed');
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
            <Button onClick={handleSyncSubmit} disabled={isSyncing || !syncPassword.trim()}>
              {isSyncing ? 'Syncing...' : 'Unlock & Sync'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PageHeader title="Settings" />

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