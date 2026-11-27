import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const controlBase =
  "block w-full rounded-[10px] border bg-white px-3 text-[15px] text-ink transition-colors " +
  "placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-brand-600/15 focus:border-brand-600 " +
  "disabled:bg-mist disabled:text-slate-500";

function controlClasses(invalid: boolean | undefined, className?: string) {
  return cn(controlBase, invalid ? "border-red-400" : "border-slate-300 hover:border-slate-400", className);
}

type FieldProps = {
  label: string;
  htmlFor: string;
  error?: string[];
  hint?: ReactNode;
  required?: boolean;
  children: ReactNode;
  className?: string;
};

/** Label + control + hint + error message, wired up for accessibility. */
export function Field({ label, htmlFor, error, hint, required, children, className }: FieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink">
        {label}
        {required && (
          <span className="ml-0.5 text-red-500" aria-hidden>
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error?.length && (
        <p id={`${htmlFor}-hint`} className="text-[13px] text-slate-500">
          {hint}
        </p>
      )}
      <FieldError id={`${htmlFor}-error`} messages={error} />
    </div>
  );
}

export function FieldError({ id, messages }: { id?: string; messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p id={id} className="text-[13px] font-medium text-red-600" role="alert">
      {messages[0]}
    </p>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean };

export function Input({ invalid, className, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      aria-describedby={invalid && props.id ? `${props.id}-error` : undefined}
      className={controlClasses(invalid, cn("h-11", className))}
      {...props}
    />
  );
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean };

export function Textarea({ invalid, className, rows = 5, ...props }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid && props.id ? `${props.id}-error` : undefined}
      className={controlClasses(invalid, cn("py-2.5 leading-relaxed", className))}
      {...props}
    />
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean };

export function Select({ invalid, className, children, ...props }: SelectProps) {
  return (
    <select
      aria-invalid={invalid || undefined}
      aria-describedby={invalid && props.id ? `${props.id}-error` : undefined}
      className={controlClasses(invalid, cn("h-11 pr-8", className))}
      {...props}
    >
      {children}
    </select>
  );
}

/** Form-level success / error banner. */
export function FormMessage({ ok, message }: { ok?: boolean; message?: string }) {
  if (!message) return null;
  return (
    <div
      role={ok ? "status" : "alert"}
      className={cn(
        "rounded-xl border px-4 py-3 text-sm font-medium",
        ok ? "border-moss-600/25 bg-moss-50 text-moss-700" : "border-red-200 bg-red-50 text-red-700",
      )}
    >
      {message}
    </div>
  );
}
