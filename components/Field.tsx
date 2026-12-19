"use client";

interface Props {
  label: string;
  /** Optional small icon shown before the label. */
  icon?: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  /** "money" shows a ₦ sign and a number pad. "count" shows a number pad. */
  kind?: "text" | "money" | "count" | "date";
  placeholder?: string;
  hint?: string;
}

/** One labelled input, big enough to tap. */
export function Field({ label, icon, value, onChange, kind = "text", placeholder, hint }: Props) {
  const numeric = kind === "money" || kind === "count";
  return (
    <label className="block font-semibold">
      {icon ? (
        <span className="flex items-center gap-2">
          {icon}
          {label}
        </span>
      ) : (
        label
      )}
      <span className="mt-1 flex items-center rounded-2xl border-2 border-line bg-white px-4 transition-[border-color,box-shadow] duration-150 focus-within:border-blue focus-within:ring-4 focus-within:ring-blue-soft">
        {kind === "money" && (
          <span aria-hidden className="pr-1 text-lg font-bold text-muted">
            ₦
          </span>
        )}
        <input
          type={kind === "date" ? "date" : numeric ? "number" : "text"}
          inputMode={numeric ? "numeric" : undefined}
          min={numeric ? 0 : undefined}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="field-input min-h-12 w-full min-w-0 bg-transparent text-lg font-bold text-navy outline-none placeholder:font-normal placeholder:text-muted"
        />
      </span>
      {hint && <span className="mt-1 block text-sm font-normal text-muted">{hint}</span>}
    </label>
  );
}
