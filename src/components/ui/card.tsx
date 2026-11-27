import type { ComponentType, HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { EmptyIllustration } from "@/components/illustrations";
import type { IconProps } from "@/components/icons";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-slate-200 bg-white", className)} {...props} />;
}

export function Container({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...props} />;
}

export function EmptyState({
  title,
  description,
  action,
  illustration = "search",
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  illustration?: "search" | "inbox" | "bookmark" | "board";
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <EmptyIllustration variant={illustration} className="h-24 w-auto" />
      <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1 text-[15px] text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "slate",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ComponentType<IconProps>;
  tone?: "slate" | "signal" | "brand" | "moss";
}) {
  const toneClasses = {
    slate: "bg-mist text-ink",
    signal: "bg-signal-100 text-ink",
    brand: "bg-brand-50 text-brand-700",
    moss: "bg-moss-50 text-moss-700",
  }[tone];

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {Icon && (
          <span className={cn("flex size-9 items-center justify-center rounded-xl", toneClasses)}>
            <Icon size={18} />
          </span>
        )}
      </div>
      <p className="mt-3 text-3xl font-extrabold tracking-tight text-ink">{value}</p>
      {hint && <p className="mt-1 text-[13px] text-slate-500">{hint}</p>}
    </Card>
  );
}

/** Small heading used inside cards and page sections. */
export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="text-lg font-bold tracking-tight text-ink">{children}</h2>
      {action}
    </div>
  );
}
