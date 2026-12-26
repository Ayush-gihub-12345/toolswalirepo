import { useId } from "react";
import { ChevronDown } from "../icons.jsx";

/** A labelled drop-down. options: [{ key, label, hint? }]. The hint of the chosen option shows underneath. */
export default function OptionDropdown({ options, value, onChange, label }) {
  const id = useId();
  const active = options.find((o) => o.key === value);
  return (
    <div>
      {label && <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-[var(--fg)]">{label}</label>}
      <span className="relative block">
        <select id={id} aria-label={label ? undefined : "Choose an option"} value={value ?? ""} onChange={(e) => onChange(options.find((o) => String(o.key) === e.target.value)?.key ?? e.target.value)}
          className="input appearance-none pe-10">
          {!active && <option value="" disabled>Choose one</option>}
          {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      </span>
      {active?.hint && <p className="mt-1.5 text-xs text-muted">{active.hint}</p>}
    </div>
  );
}
