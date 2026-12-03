import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-md border border-line bg-surface px-4 text-ink placeholder:text-faint " +
  "font-serif text-[1.05rem] transition-[border-color,box-shadow] duration-200 " +
  "hover:border-line-strong/60 focus:outline-none focus:border-primary focus:shadow-focus " +
  "aria-[invalid=true]:border-tense disabled:opacity-50";

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  error?: string;
  htmlFor: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label id={`${htmlFor}-label`} htmlFor={htmlFor} className="eyebrow text-muted">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-sm italic text-tense" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-sm italic text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  /** Small icon shown inside the field, on the left (e.g. a map pin for places). */
  leadingIcon?: ReactNode;
};

export function Input({ className, leadingIcon, ...props }: InputProps) {
  const input = <input className={cn(control, "h-12", leadingIcon && "pl-10", className)} {...props} />;
  if (!leadingIcon) return input;
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted [&_svg]:size-4">{leadingIcon}</span>
      {input}
    </div>
  );
}

/** Date and time use native pickers (best mobile UX) with brand styling. */
const picker = "tabular-nums [&::-webkit-calendar-picker-indicator]:opacity-60";

export function DateInput({ className, ...props }: Omit<InputProps, "type">) {
  return <Input type="date" className={cn(picker, className)} {...props} />;
}

export function TimeInput({ className, ...props }: Omit<InputProps, "type">) {
  return <Input type="time" className={cn(picker, className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, "min-h-28 py-3 leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(control, "h-12 appearance-none pr-10", className)} {...props}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
    </div>
  );
}

/** Pick one of a few options (e.g. birth time precision). */
export function Choice<T extends string>({
  id,
  name,
  value,
  onChange,
  options,
}: {
  /** Same id as the Field's htmlFor: the Field label then names the group. */
  id: string;
  name: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; hint?: string }[];
}) {
  return (
    <div id={id} role="radiogroup" aria-labelledby={`${id}-label`} className="grid gap-2 sm:grid-cols-3">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <label
            key={o.value}
            className={cn(
              "cursor-pointer rounded-md border px-4 py-3 transition-colors duration-200 has-[:focus-visible]:border-primary has-[:focus-visible]:shadow-focus",
              active ? "border-primary bg-primary/8 text-ink" : "border-line bg-surface text-muted hover:border-line-strong/60",
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={active}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            <span className="eyebrow block text-ink">{o.label}</span>
            {o.hint && <span className="mt-0.5 block text-sm italic">{o.hint}</span>}
          </label>
        );
      })}
    </div>
  );
}
