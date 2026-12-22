import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  /** Optional trailing meta (e.g. a count). Decorative: hidden from assistive tech. */
  meta?: string;
}

export interface SelectProps {
  /** Id of the trigger button. Label, listbox, options and error ids derive from it. */
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  tone?: 'light' | 'dark';
  className?: string;
  /** Keep the label for assistive tech but hide it visually. */
  hideLabel?: boolean;
  /** Forwarded to the trigger button (React 19 ref prop). */
  ref?: Ref<HTMLButtonElement>;
}

const MAX_POPUP_H = 280;
/** Approximate rendered option height + panel padding, for flip measurement. */
const OPTION_H = 42;
const TYPEAHEAD_RESET_MS = 600;

const TONES = {
  light: {
    label: 'text-mute',
    trigger: 'text-ink',
    placeholder: 'text-mute-2',
    rule: 'border-line hover:border-ink/40 focus-visible:border-green aria-expanded:border-ink',
    focusLine: 'focus-visible:shadow-[0_1px_0_0_var(--color-green)]',
    ruleError: 'border-danger',
    chevron: 'text-mute',
    panel:
      'border-line bg-paper text-ink shadow-[0_18px_40px_-18px_rgba(10,12,11,0.28),0_2px_6px_-2px_rgba(10,12,11,0.06)]',
    active: 'bg-mint text-ink',
    idle: 'text-graphite',
    meta: 'text-mute-2',
    check: 'text-green',
    error: 'text-danger',
  },
  dark: {
    label: 'text-white/50',
    trigger: 'text-white',
    placeholder: 'text-white/40',
    rule: 'border-white/20 hover:border-white/45 focus-visible:border-green-glow aria-expanded:border-white/60',
    focusLine: 'focus-visible:shadow-[0_1px_0_0_var(--color-green-glow)]',
    ruleError: 'border-[#ff8a7a]',
    chevron: 'text-white/55',
    panel:
      'border-white/12 bg-[#111614] text-white shadow-[0_22px_48px_-16px_rgba(0,0,0,0.7)]',
    active: 'bg-white/8 text-white',
    idle: 'text-white/75',
    meta: 'text-white/35',
    check: 'text-green-glow',
    error: 'text-[#ff8a7a]',
  },
} as const;

/** Visible vertical band for a popup: the viewport, narrowed by any clipping ancestor. */
function visibleBounds(el: HTMLElement) {
  let top = 0;
  let bottom = window.innerHeight;
  for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === 'hidden' || overflowY === 'clip' || overflowY === 'auto' || overflowY === 'scroll') {
      const r = node.getBoundingClientRect();
      top = Math.max(top, r.top);
      bottom = Math.min(bottom, r.bottom);
    }
  }
  return { top, bottom };
}

/**
 * Accessible custom dropdown (WAI-ARIA select-only combobox).
 * Focus stays on the trigger; the active option is announced via aria-activedescendant.
 */
export function Select({
  id,
  label,
  value,
  options,
  onChange,
  placeholder = 'Select',
  error,
  tone = 'light',
  className = '',
  hideLabel = false,
  ref,
}: SelectProps) {
  const t = TONES[tone];
  const labelId = `${id}-label`;
  const listboxId = `${id}-listbox`;
  const errorId = `${id}-error`;
  const optionId = (i: number) => `${id}-option-${i}`;

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef({ buffer: '', timer: 0 });

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [placement, setPlacement] = useState<'down' | 'up'>('down');

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  useImperativeHandle(ref, () => triggerRef.current as HTMLButtonElement, []);

  const openList = (start?: number) => {
    // Flip upward when there is not enough room below the trigger.
    const trigger = triggerRef.current;
    if (trigger) {
      const rect = trigger.getBoundingClientRect();
      const bounds = visibleBounds(trigger);
      const wanted = Math.min(MAX_POPUP_H, options.length * OPTION_H + 12) + 12;
      const below = bounds.bottom - rect.bottom;
      const above = rect.top - bounds.top;
      setPlacement(below < wanted && above > below ? 'up' : 'down');
    }
    setActive(start ?? (selectedIndex >= 0 ? selectedIndex : 0));
    setOpen(true);
  };

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  const commit = (index: number) => {
    const opt = options[index];
    if (opt && opt.value !== value) onChange(opt.value);
    close(true);
  };

  /* Keep the active option in view inside the scrolling panel. */
  useLayoutEffect(() => {
    if (!open || active < 0) return;
    const list = listRef.current;
    const el = list?.children[active] as HTMLElement | undefined;
    if (!list || !el) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top - 6;
    else if (bottom > list.scrollTop + list.clientHeight)
      list.scrollTop = bottom - list.clientHeight + 6;
  }, [open, active]);

  /* Close on any pointerdown outside the component. */
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, close]);

  useEffect(() => () => window.clearTimeout(typeahead.current.timer), []);

  /** Type-ahead: match on accumulated prefix; a repeated single letter cycles. */
  const matchTypeahead = (char: string): number => {
    const ta = typeahead.current;
    window.clearTimeout(ta.timer);
    ta.buffer += char.toLowerCase();
    ta.timer = window.setTimeout(() => (ta.buffer = ''), TYPEAHEAD_RESET_MS);

    const cycling = ta.buffer.split('').every((c) => c === ta.buffer[0]);
    const query = cycling ? ta.buffer[0] : ta.buffer;
    const from = open ? active : selectedIndex;
    const start = cycling ? from + 1 : Math.max(from, 0);
    const n = options.length;
    for (let k = 0; k < n; k++) {
      const i = (start + k) % n;
      if (options[i].label.toLowerCase().startsWith(query)) return i;
    }
    return -1;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1;
    const isChar = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;

    if (!open) {
      switch (e.key) {
        case 'ArrowDown':
        case 'ArrowUp':
        case 'Enter':
        case ' ':
          e.preventDefault();
          openList();
          return;
        case 'Home':
          e.preventDefault();
          openList(0);
          return;
        case 'End':
          e.preventDefault();
          openList(last);
          return;
      }
      if (isChar) {
        const i = matchTypeahead(e.key);
        if (i >= 0) openList(i);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActive((i) => Math.min(i + 1, last));
        return;
      case 'ArrowUp':
        e.preventDefault();
        if (e.altKey) return commit(active);
        setActive((i) => Math.max(i - 1, 0));
        return;
      case 'Home':
        e.preventDefault();
        setActive(0);
        return;
      case 'End':
        e.preventDefault();
        setActive(last);
        return;
      case 'PageDown':
        e.preventDefault();
        setActive((i) => Math.min(i + 10, last));
        return;
      case 'PageUp':
        e.preventDefault();
        setActive((i) => Math.max(i - 10, 0));
        return;
      case 'Enter':
        e.preventDefault();
        commit(active);
        return;
      case ' ':
        e.preventDefault();
        // While typing a multi-word prefix, space belongs to the search.
        if (typeahead.current.buffer) {
          const i = matchTypeahead(' ');
          if (i >= 0) setActive(i);
        } else {
          commit(active);
        }
        return;
      case 'Escape':
        e.preventDefault();
        close(true);
        return;
      case 'Tab':
        close(false);
        return;
    }
    if (isChar) {
      const i = matchTypeahead(e.key);
      if (i >= 0) setActive(i);
    }
  };

  return (
    <div ref={rootRef} className={`relative min-w-0 ${className}`}>
      {/* Labels the combobox via aria-labelledby; a click focuses the trigger. */}
      <label
        id={labelId}
        onClick={() => triggerRef.current?.focus()}
        className={hideLabel ? 'sr-only' : `t-label block select-none ${t.label}`}
      >
        {label}
      </label>

      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-labelledby={labelId}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onClick={() => (open ? close(true) : openList())}
        onKeyDown={onKeyDown}
        className={`group flex w-full cursor-pointer items-center justify-between gap-3 rounded-none border-0 border-b bg-transparent px-0 py-3 text-left text-[16px] transition-[border-color,box-shadow] duration-300 focus-visible:outline-none ${t.focusLine} ${
          error ? t.ruleError : t.rule
        }`}
      >
        <span className={`min-w-0 truncate ${selected ? t.trigger : t.placeholder}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.5}
          className={`h-4 w-4 shrink-0 transition-transform duration-300 ease-[var(--ease-editorial)] ${t.chevron} ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          tabIndex={-1}
          data-lenis-prevent
          className={`absolute left-0 right-0 z-50 max-h-[280px] min-w-[12rem] overflow-y-auto overscroll-contain rounded-[4px] border py-1.5 opacity-100 transition-[opacity,translate] duration-200 ease-[var(--ease-editorial)] starting:opacity-0 [scrollbar-width:thin] ${
            placement === 'up'
              ? 'bottom-full mb-2 starting:translate-y-1'
              : 'top-full mt-2 starting:-translate-y-1'
          } ${t.panel}`}
        >
          {options.map((opt, i) => {
            const isSelected = i === selectedIndex;
            const isActive = i === active;
            return (
              <li
                key={opt.value}
                id={optionId(i)}
                role="option"
                aria-selected={isSelected}
                onPointerMove={() => active !== i && setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => commit(i)}
                className={`flex cursor-pointer select-none items-center gap-3 px-3.5 py-2.5 text-[14px] leading-snug transition-colors duration-150 ${
                  isActive ? t.active : t.idle
                }`}
              >
                <span className="min-w-0 flex-1">{opt.label}</span>
                {opt.meta && (
                  <span aria-hidden="true" className={`font-mono text-[11px] tabular-nums ${t.meta}`}>
                    {opt.meta}
                  </span>
                )}
                <Check
                  aria-hidden="true"
                  strokeWidth={2}
                  className={`h-3.5 w-3.5 shrink-0 ${t.check} ${isSelected ? '' : 'invisible'}`}
                />
              </li>
            );
          })}
        </ul>
      )}

      {error && (
        <p id={errorId} className={`mt-2 text-[13px] ${t.error}`}>
          {error}
        </p>
      )}
    </div>
  );
}
