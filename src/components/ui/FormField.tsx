import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

const base =
  'w-full rounded-2xl border bg-paper px-4 py-3 text-[15px] text-default placeholder:text-subtle-ink transition-colors focus:outline-none focus:ring-2 focus:ring-focus/40 focus:border-teal-500';

const border = (invalid?: boolean) => (invalid ? 'border-danger-600' : 'border-hairline');

const chevron =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233d5a5e' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";

interface InvalidProp {
  invalid?: boolean;
}

function a11y(id: string | undefined, invalid?: boolean) {
  return {
    'aria-invalid': invalid || undefined,
    'aria-describedby': invalid && id ? `${id}-error` : undefined,
  } as const;
}

export function Field({
  id,
  label,
  optional,
  error,
  children,
  className = '',
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[14px] font-medium text-default">
          {label}
        </label>
        {optional && <span className="text-[12px] text-subtle-ink">Optional</span>}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-danger-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({
  invalid,
  className = '',
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & InvalidProp) {
  return (
    <input
      {...rest}
      {...a11y(rest.id, invalid)}
      className={`${base} ${border(invalid)} ${className}`}
    />
  );
}

export function TextArea({
  invalid,
  className = '',
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & InvalidProp) {
  return (
    <textarea
      {...rest}
      {...a11y(rest.id, invalid)}
      className={`${base} ${border(invalid)} resize-y ${className}`}
    />
  );
}

export function SelectInput({
  invalid,
  className = '',
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & InvalidProp) {
  return (
    <select
      {...rest}
      {...a11y(rest.id, invalid)}
      style={{ backgroundImage: chevron }}
      className={`${base} ${border(invalid)} appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat pr-10 ${className}`}
    >
      {children}
    </select>
  );
}
