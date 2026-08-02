
import { NavLink } from 'react-router-dom';
import { FileText, Copy, Search, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { id: 'notes', label: 'Notes', icon: FileText, path: '/' },
  { id: 'templates', label: 'Templates', icon: Copy, path: '/templates' },
  { id: 'search', label: 'Search', icon: Search, path: '/search' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
];

export function BottomDock() {
  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 z-50 w-full max-w-md h-16 bg-background border-t border-border flex items-center justify-around px-2 pb-safe">
      {navItems.map((item) => (
        <NavLink
          key={item.id}
          to={item.path}
          className={({ isActive }) =>
            cn(
              "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
              isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )
          }
        >
          <item.icon className="w-5 h-5" />
          <span className="text-[10px] font-medium">{item.label}</span>
        </NavLink>
      ))}
    </div>
  );
}