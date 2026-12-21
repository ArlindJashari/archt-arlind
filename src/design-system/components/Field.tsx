import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "../cn";
import { Button } from "./Button";

// 16px (text-body) on phones: any smaller and iOS zooms the page in when a field is tapped.
const control =
  "w-full rounded-control border border-ink/15 bg-canvas px-4 text-body sm:text-small text-ink placeholder:text-ink-soft transition-colors duration-base ease-ds-out " +
  "hover:border-ink/40 focus-visible:border-ink focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-danger";

export const TextField = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn(control, "h-11", className)} {...props} />
));
TextField.displayName = "TextField";

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn(control, "min-h-28 py-3", className)} {...props} />
));
TextArea.displayName = "TextArea";

export interface SelectOption {
  value: string;
  label: string;
  /** Optional quiet line beneath the label inside the open menu. */
  description?: string;
  disabled?: boolean;
}

export interface SelectFieldProps {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  /** Optional top option that resets the selection back to empty. */
  clearLabel?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-label"?: string;
}

const CLEAR_VALUE = "__ds_select_clear__";

/**
 * Custom Soho-styled select built on Radix Select: square corners, hairline border, warm canvas menu,
 * pale-stone hover highlight and full keyboard accessibility — never OS-native dropdown chrome.
 */
export const SelectField = forwardRef<HTMLButtonElement, SelectFieldProps>(
  (
    {
      id,
      name,
      value,
      defaultValue,
      onValueChange,
      options,
      placeholder = "Select an option",
      clearLabel,
      disabled,
      required,
      className,
      "aria-invalid": ariaInvalid,
      "aria-describedby": ariaDescribedBy,
      "aria-label": ariaLabel,
    },
    ref
  ) => {
    const handleChange = (next: string) => {
      onValueChange?.(next === CLEAR_VALUE ? "" : next);
    };

    return (
      <SelectPrimitive.Root
        name={name}
        value={value}
        defaultValue={defaultValue}
        onValueChange={handleChange}
        disabled={disabled}
        required={required}
      >
        <SelectPrimitive.Trigger
          ref={ref}
          id={id}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          aria-label={ariaLabel}
          className={cn(
            control,
            "group flex h-11 items-center justify-between gap-3 text-left",
            "data-[state=open]:border-ink data-[placeholder]:text-ink-soft [&>span]:truncate",
            className
          )}
        >
          <SelectPrimitive.Value placeholder={placeholder} />
          <SelectPrimitive.Icon asChild>
            <ChevronDown
              aria-hidden
              className="size-4 shrink-0 text-ink-soft transition-transform duration-base ease-ds-out group-data-[state=open]:rotate-180"
              strokeWidth={1.5}
            />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={4}
            align="start"
            className={cn(
              "relative z-overlay max-h-80 w-[var(--radix-select-trigger-width)] overflow-hidden",
              "rounded-control border border-ink/20 bg-canvas text-ink shadow-float",
              "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0",
              "data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1"
            )}
          >
            <SelectPrimitive.ScrollUpButton className="flex h-7 cursor-default items-center justify-center border-b border-ink/10 bg-canvas text-ink-soft">
              <ChevronUp className="size-3.5" strokeWidth={1.5} />
            </SelectPrimitive.ScrollUpButton>

            <SelectPrimitive.Viewport data-lenis-prevent className="w-full py-1">
              {clearLabel && (
                <>
                  <SelectPrimitive.Item
                    value={CLEAR_VALUE}
                    className={cn(
                      "relative flex min-h-10 w-full cursor-pointer select-none items-center justify-between gap-4 px-4 py-2 text-body text-ink-soft outline-none transition-colors duration-fast sm:text-small",
                      "data-[highlighted]:bg-canvas-sunk data-[highlighted]:text-ink"
                    )}
                  >
                    <SelectPrimitive.ItemText>{clearLabel}</SelectPrimitive.ItemText>
                  </SelectPrimitive.Item>
                  <SelectPrimitive.Separator className="my-1 h-px bg-ink/10" />
                </>
              )}

              {options.map((opt) => (
                <SelectPrimitive.Item
                  key={opt.value}
                  value={opt.value}
                  disabled={opt.disabled}
                  className={cn(
                    "relative flex min-h-11 w-full cursor-pointer select-none items-center justify-between gap-4 px-4 py-2.5 text-body text-ink outline-none transition-colors duration-fast sm:text-small",
                    "data-[highlighted]:bg-canvas-sunk data-[highlighted]:text-ink",
                    "data-[state=checked]:bg-canvas-sunk/60 data-[state=checked]:font-medium",
                    "data-[disabled]:pointer-events-none data-[disabled]:opacity-40"
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                    {opt.description && (
                      <span className="mt-0.5 block truncate text-caption font-normal text-ink-soft">
                        {opt.description}
                      </span>
                    )}
                  </span>
                  <SelectPrimitive.ItemIndicator className="shrink-0 text-ink">
                    <Check className="size-4" strokeWidth={1.5} />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>

            <SelectPrimitive.ScrollDownButton className="flex h-7 cursor-default items-center justify-center border-t border-ink/10 bg-canvas text-ink-soft">
              <ChevronDown className="size-3.5" strokeWidth={1.5} />
            </SelectPrimitive.ScrollDownButton>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    );
  }
);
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
      <label htmlFor={id} className="text-small font-medium text-ink">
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

/** Input and button inside one square hairline bar: subscribe, search, invite. */
export const InlineField = forwardRef<HTMLInputElement, InlineFieldProps>(({ buttonLabel, loading, label, className, ...props }, ref) => (
  <div className={cn("flex h-11 items-center gap-2 rounded-control border border-ink/15 bg-canvas pl-4 pr-1 transition-colors duration-base hover:border-ink/40 focus-within:border-ink", className)}>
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
