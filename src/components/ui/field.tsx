import { useId, type ComponentProps, type ReactNode } from "react";

const controlClass =
  "w-full rounded-control border border-line-strong bg-surface-1 px-3 text-base text-text transition-colors duration-(--duration-micro) placeholder:text-muted/80 hover:border-muted focus-visible:border-accent focus-visible:outline-offset-0 disabled:opacity-50 aria-invalid:border-danger";

/** One option of a radio or checkbox group. */
export const choiceClass =
  "inline-flex min-h-control cursor-pointer items-center gap-2 rounded-control border border-line-strong px-4 text-meta transition-colors duration-(--duration-micro) hover:border-muted has-checked:border-accent has-checked:bg-accent/10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent has-disabled:cursor-not-allowed has-disabled:opacity-45";

type FieldProps = { label: string; error?: string; hint?: string };

function FieldShell({
  label,
  error,
  hint,
  className = "",
  children,
}: FieldProps & {
  className?: string;
  children: (control: {
    id: string;
    "aria-invalid": true | undefined;
    "aria-describedby": string | undefined;
  }) => ReactNode;
}) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="text-meta font-semibold">
        {label}
      </label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
      })}
      {error ? (
        <p id={`${id}-error`} className="text-meta text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-label text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Field({
  label,
  error,
  hint,
  className,
  ...inputProps
}: ComponentProps<"input"> & FieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {(control) => (
        <input
          {...control}
          className={`min-h-control ${controlClass}`}
          {...inputProps}
        />
      )}
    </FieldShell>
  );
}

export function TextareaField({
  label,
  error,
  hint,
  className,
  ...textareaProps
}: ComponentProps<"textarea"> & FieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {(control) => (
        <textarea
          {...control}
          className={`min-h-32 py-2 leading-relaxed ${controlClass}`}
          {...textareaProps}
        />
      )}
    </FieldShell>
  );
}

export function SelectField({
  label,
  error,
  hint,
  className,
  children,
  ...selectProps
}: ComponentProps<"select"> & FieldProps) {
  return (
    <FieldShell label={label} error={error} hint={hint} className={className}>
      {(control) => (
        <select
          {...control}
          className={`min-h-control ${controlClass}`}
          {...selectProps}
        >
          {children}
        </select>
      )}
    </FieldShell>
  );
}
