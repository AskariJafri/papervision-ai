import { cn } from "@/lib/utils";

export function Logo({ className, withText = true }: { className?: string; withText?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="relative grid size-7 place-items-center rounded-lg bg-gradient-to-br from-primary to-accent shadow-[0_4px_16px_-6px_hsl(var(--primary)/0.9)]">
        <svg viewBox="0 0 24 24" className="size-4 text-primary-foreground" fill="none">
          <path
            d="M4 5.5A1.5 1.5 0 0 1 5.5 4H13l5 5v9.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-13Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M12.5 4v5h5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="11" cy="14.5" r="2.4" stroke="currentColor" strokeWidth="1.6" />
          <path d="m13 16.5 1.8 1.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
      {withText && (
        <span className="text-sm font-semibold tracking-tight">
          PaperVision<span className="text-primary"> AI</span>
        </span>
      )}
    </span>
  );
}
