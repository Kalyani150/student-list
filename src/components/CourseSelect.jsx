import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BookIcon, CheckIcon, ChevronDownIcon, SearchIcon, XIcon } from './Icons';

const PANEL_MAX = 320; // px, max height of the dropdown panel

/**
 * Custom, searchable, grouped dropdown.
 * The panel uses fixed positioning so it isn't clipped by the scrolling modal,
 * and flips above the trigger when there isn't room below.
 */
export default function CourseSelect({ id, name, value, groups, placeholder, error, describedBy, onChange, onBlur }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const [pos, setPos] = useState(null);

  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const searchRef = useRef(null);
  const listRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groups
      .map((g) => ({ ...g, courses: g.courses.filter((c) => !q || c.toLowerCase().includes(q)) }))
      .filter((g) => g.courses.length);
  }, [groups, query]);

  const flat = useMemo(() => filtered.flatMap((g) => g.courses), [filtered]);

  const place = () => {
    const r = triggerRef.current?.getBoundingClientRect();
    if (!r) return;
    const below = window.innerHeight - r.bottom - 12;
    const above = r.top - 12;
    const up = below < 240 && above > below;
    setPos({
      left: r.left,
      width: r.width,
      maxHeight: Math.min(PANEL_MAX, up ? above : below),
      ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }),
    });
  };

  const openPanel = () => {
    place();
    setQuery('');
    setActive(Math.max(0, groups.flatMap((g) => g.courses).indexOf(value)));
    setOpen(true);
  };

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const choose = (course) => {
    onChange(course);
    close();
  };

  // Keep the panel attached to the trigger while open
  useLayoutEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    const update = () => place();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!panelRef.current?.contains(e.target) && !triggerRef.current?.contains(e.target)) {
        setOpen(false);
        onBlur?.();
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open, onBlur]);

  // Scroll the highlighted option into view
  useEffect(() => {
    if (!open || active < 0) return;
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const onTriggerKey = (e) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      openPanel();
    }
  };

  const onPanelKey = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (flat.length ? (i + 1) % flat.length : -1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (flat.length ? (i - 1 + flat.length) % flat.length : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (flat[active]) choose(flat[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation(); // don't close the whole modal
      close();
    } else if (e.key === 'Tab') {
      setOpen(false);
      onBlur?.();
    }
  };

  const listboxId = `${id}-listbox`;

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        name={name}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        onClick={() => (open ? close() : openPanel())}
        onKeyDown={onTriggerKey}
        className={`relative flex w-full items-center rounded-lg border bg-white py-2.5 pl-10 pr-10 text-left text-sm outline-none transition focus:ring-4 ${
          error
            ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-100'
            : open
              ? 'border-indigo-500 ring-4 ring-indigo-100'
              : 'border-slate-300 hover:border-slate-400 focus:border-indigo-500 focus:ring-indigo-100'
        }`}
      >
        <span className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 ${error ? 'text-rose-400' : 'text-slate-400'}`}>
          <BookIcon className="h-[18px] w-[18px]" />
        </span>
        {value ? (
          <span className="truncate font-medium text-slate-900">{value}</span>
        ) : (
          <span className="truncate text-slate-400">{placeholder}</span>
        )}
        <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
          <ChevronDownIcon className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>

      {open && pos && (
        <div
          ref={panelRef}
          onKeyDown={onPanelKey}
          style={{ position: 'fixed', left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxHeight }}
          className="z-[70] flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 ring-1 ring-slate-900/5"
        >
          <div className="border-b border-slate-100 p-2">
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5 text-slate-400">
                <SearchIcon className="h-4 w-4" />
              </span>
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                placeholder="Search courses…"
                aria-label="Search courses"
                aria-controls={listboxId}
                aria-activedescendant={active >= 0 ? `${id}-opt-${active}` : undefined}
                className="block w-full rounded-lg border-0 bg-slate-50 py-2 pl-8 pr-8 text-sm text-slate-900 outline-none ring-1 ring-inset ring-slate-200 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    searchRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-slate-400 hover:text-slate-600"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <ul ref={listRef} id={listboxId} role="listbox" aria-label="Courses" className="flex-1 overflow-y-auto overscroll-contain py-1">
            {filtered.length === 0 && (
              <li className="px-4 py-8 text-center text-sm text-slate-500">No courses match "{query}"</li>
            )}
            {filtered.map((group) => (
              <li key={group.label} role="presentation">
                <p className="sticky top-0 z-10 bg-white/95 px-3 pb-1 pt-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 backdrop-blur">
                  {group.label}
                </p>
                <ul role="group" aria-label={group.label} className="px-1.5">
                  {group.courses.map((course) => {
                    const i = flat.indexOf(course);
                    const selected = course === value;
                    const highlighted = i === active;
                    return (
                      <li
                        key={course}
                        id={`${id}-opt-${i}`}
                        data-index={i}
                        role="option"
                        aria-selected={selected}
                        onMouseEnter={() => setActive(i)}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => choose(course)}
                        className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                          highlighted ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700'
                        } ${selected ? 'font-semibold' : ''}`}
                      >
                        <span className="truncate">{course}</span>
                        {selected && <CheckIcon className="h-4 w-4 shrink-0 text-indigo-600" />}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
