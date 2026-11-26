import { Search, X } from 'lucide-react';

export interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  className?: string;
}

/** Pill search bar, after the reference's rounded search control. */
export function SearchField({
  value,
  onChange,
  placeholder,
  label,
  className = '',
}: SearchFieldProps) {
  return (
    <div className={`relative w-full ${className}`}>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle-ink"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className="w-full rounded-full border border-hairline bg-paper py-2 pl-10 pr-9 text-[13.5px] text-default shadow-[0_1px_2px_rgb(11_46_51_/_0.05)] transition-colors placeholder:text-subtle-ink focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-focus/30 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-subtle-ink transition-colors hover:bg-mist hover:text-default cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
