
import { Outlet } from 'react-router-dom';
import { BottomDock } from '@/components/BottomDock';
import { ReloadPrompt } from '@/components/ReloadPrompt';
import { Toaster } from '@/components/ui/sonner';

export default function AppLayout() {
  return (
    <div className="flex flex-col min-h-[100dvh] w-full max-w-md mx-auto bg-background text-foreground relative shadow-sm border-x border-border/50">
      <main className="flex-1 flex flex-col relative w-full h-full min-h-0">
        <Outlet />
      </main>
      <ReloadPrompt />
      <BottomDock />
      <Toaster />
    </div>
  );
}