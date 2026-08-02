import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ReloadPrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered: ', r);
    },
    onRegisterError(error) {
      console.log('SW registration error', error);
    },
  });

  if (!needRefresh) return null;

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-sm">
      <div className="bg-primary text-primary-foreground p-4 rounded-xl shadow-2xl flex flex-col gap-3 border border-primary/20 animate-in slide-in-from-bottom-5">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-bold flex items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin-slow" /> 
              Update Available!
            </h3>
            <p className="text-sm mt-1 opacity-90">
              A new version of NoteTaker is ready. Reload to get the latest features and bug fixes.
            </p>
          </div>
          <button 
            onClick={() => setNeedRefresh(false)}
            className="p-1 hover:bg-primary-foreground/20 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        
        <Button 
          variant="secondary" 
          className="w-full font-bold"
          onClick={() => updateServiceWorker(true)}
        >
          Reload & Update App
        </Button>
      </div>
    </div>
  );
}