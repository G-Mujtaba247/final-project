import { AlertCircle, Inbox } from "lucide-react";
import { Button } from "./button";

export function DataSkeleton({ rows = 3, className = "" }) {
  return (
    <div className={`space-y-4 ${className}`} role="status" aria-label="Loading content">
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="h-24 animate-pulse rounded-2xl border border-border bg-muted"
        />
      ))}
    </div>
  );
}

export function EmptyState({
  title = "Nothing to show",
  description,
  action,
  actionLabel,
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
      <span className="mb-4 flex size-11 items-center justify-center rounded-full bg-secondary/10 text-secondary">
        <Inbox className="size-5" aria-hidden="true" />
      </span>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>}
      {action && actionLabel && (
        <Button type="button" variant="outline" size="sm" className="mt-5" onClick={action}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({ title = "Unable to load this content", description, onRetry }) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-destructive/20 bg-destructive/5 px-5 py-4 sm:flex-row sm:items-center sm:justify-between" role="alert">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
        <div>
          <p className="font-semibold text-foreground">{title}</p>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      {onRetry && (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
