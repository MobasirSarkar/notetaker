import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  action?: ReactNode;
  children?: ReactNode;
}

export function PageHeader({ title, action, children }: PageHeaderProps) {
  return (
    <div className="p-4 bg-background border-b border-border sticky top-0 z-10 flex items-center justify-between shadow-sm">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {action && <div>{action}</div>}
      {children}
    </div>
  );
}