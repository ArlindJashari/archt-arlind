import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "../cn";
import { Button } from "./Button";

// 16px (text-body) on phones: any smaller and iOS zooms the page in when a field is tapped.
const control =
  "w-full rounded-control border border-ink/15 bg-transparent px-4 text-body sm:text-small text-ink placeholder:text-ink-soft transition-colors duration-base " +
  "hover:border-ink/30 focus-visible:border-ink/60 focus-visible:outline-none disabled:opacity-50 aria-[invalid=true]:border-danger";

export const TextField = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(control, "h-11", className)} {...props} />
));
TextField.displayName = "TextField";

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn(control, "min-h-28 py-3", className)} {...props} />
));
TextArea.displayName = "TextArea";

/** Native select with the same hairline as TextField (keeps mobile pickers and accessibility). */
export const SelectField = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(({ className, children, ...props }, ref) => (
  <select ref={ref} className={cn(control, "h-11 appearance-none pr-10", className)} style={{ backgroundRepeat: "no-repeat", backgroundPosition: "right 1rem center", backgroundSize: "1rem", backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238f8983' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} {...props}>
    {children}
  </select>
));
SelectField.displayName = "SelectField";

export interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
  className?: string;
}

/** Label + control + hint/error wiring. Pass a render function so the id and aria props reach the control. */
export const Field = ({ label, hint, error, children, className }: FieldProps) => {
  const id = useId();
  const noteId = `${id}-note`;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-small font-semibold">
        {label}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": error || hint ? noteId : undefined })}
      {(error || hint) && (
        <p id={noteId} className={cn("text-caption", error ? "text-danger" : "text-ink-soft")}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
};

export interface InlineFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  buttonLabel: string;
  loading?: boolean;
  /** Visible even to screen readers; inputs must always be labelled. */
  label: string;
}

/** Input and button inside one hairline pill: subscribe, search, invite. */
export const InlineField = forwardRef<HTMLInputElement, InlineFieldProps>(({ buttonLabel, loading, label, className, ...props }, ref) => (
  <div className={cn("flex h-11 items-center gap-2 rounded-control border border-ink/15 pl-4 pr-1 transition-colors duration-base focus-within:border-ink/60", className)}>
    <label className="sr-only" htmlFor={props.id}>
      {label}
    </label>
    <input ref={ref} className="h-full min-w-0 flex-1 bg-transparent text-body text-ink outline-none placeholder:text-ink-soft sm:text-small" {...props} />
    <Button type="submit" size="sm" disabled={loading} className="h-9 rounded-chip">
      {loading ? "Sending…" : buttonLabel}
    </Button>
  </div>
));
InlineField.displayName = "InlineField";
