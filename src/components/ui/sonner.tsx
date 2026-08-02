import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          success: "group-[.toaster]:!bg-emerald-50 group-[.toaster]:!border-emerald-200 dark:group-[.toaster]:!bg-emerald-500/10 dark:group-[.toaster]:!border-emerald-500/20 [&_[data-title]]:!text-emerald-600 [&_[data-icon]]:!text-emerald-600",
          error: "group-[.toaster]:!bg-rose-50 group-[.toaster]:!border-rose-200 dark:group-[.toaster]:!bg-rose-500/10 dark:group-[.toaster]:!border-rose-500/20 [&_[data-title]]:!text-rose-600 [&_[data-icon]]:!text-rose-600",
          warning: "group-[.toaster]:!bg-amber-50 group-[.toaster]:!border-amber-200 dark:group-[.toaster]:!bg-amber-500/10 dark:group-[.toaster]:!border-amber-500/20 [&_[data-title]]:!text-amber-600 [&_[data-icon]]:!text-amber-600",
          info: "group-[.toaster]:!bg-blue-50 group-[.toaster]:!border-blue-200 dark:group-[.toaster]:!bg-blue-500/10 dark:group-[.toaster]:!border-blue-500/20 [&_[data-title]]:!text-blue-600 [&_[data-icon]]:!text-blue-600",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
