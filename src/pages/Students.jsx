import { useMemo, useState } from 'react';
import {
  ArrowPathIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FunnelIcon,
  PencilIcon,
  PhoneIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  UsersIcon,
} from '../components/Icons';
import { Avatar, Card, CourseBadge } from '../components/ui';
import { formatDate } from '../utils/format';
import { COURSES } from '../constants/courses';

const PAGE_SIZE = 5;

const COLUMNS = [
  { key: 'name', label: 'Student' },
  { key: 'age', label: 'Age' },
  { key: 'course', label: 'Course' },
  { key: 'phone', label: 'Phone' },
  { key: 'createdAt', label: 'Added', className: 'hidden lg:table-cell' },
];

// Page numbers to show, e.g. [1, '…', 4, 5, 6, '…', 12], so pagination fits on phones.
function pageList(current, count) {
  if (count <= 5) return Array.from({ length: count }, (_, i) => i + 1);
  const pages = new Set([1, count, current, current - 1, current + 1]);
  const sorted = [...pages].filter((n) => n >= 1 && n <= count).sort((a, b) => a - b);
  return sorted.flatMap((n, i) => (i && n - sorted[i - 1] > 1 ? ['…', n] : [n]));
}

function RowActions({ student, onEdit, onDelete }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <button
        onClick={() => onEdit(student)}
        title="Edit"
        aria-label={`Edit ${student.name}`}
        className="rounded-md p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
      >
        <PencilIcon className="h-4 w-4" />
      </button>
      <button
        onClick={() => onDelete(student)}
        title="Delete"
        aria-label={`Delete ${student.name}`}
        className="rounded-md p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
      >
        <TrashIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

// `initial` lets other pages open this one pre-filtered/sorted, e.g. { course: 'MBA' } or { sort: { key: 'age', dir: 'asc' } }.
// App remounts this page (via `key`) on each navigation, so these only seed the initial state.
export default function Students({ students, loading, loadError, onRetry, onAdd, onEdit, onDelete, initial = {} }) {
  const [query, setQuery] = useState('');
  const [course, setCourse] = useState(initial.course ?? '');
  // Newest first by default; the dashboard's "Average age" card opens it sorted by age
  const [sort] = useState(initial.sort ?? { key: 'createdAt', dir: 'desc' });
  const [page, setPage] = useState(1);

  // All offered courses, plus any older course values still present in the data
  const courses = useMemo(
    () => [...COURSES, ...new Set(students.map((s) => s.course).filter((c) => !COURSES.includes(c)))],
    [students]
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = students.filter(
      (s) =>
        (!course || s.course.trim() === course) &&
        (!q || [s.name, s.email, s.course, s.phone ?? ''].some((v) => v.toLowerCase().includes(q)))
    );
    const dir = sort.dir === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      const x = a[sort.key] ?? '';
      const y = b[sort.key] ?? '';
      return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * dir;
    });
  }, [students, query, course, sort]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const from = rows.length ? (current - 1) * PAGE_SIZE + 1 : 0;
  const to = Math.min(current * PAGE_SIZE, rows.length);

  const filtersActive = query.trim() || course;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Students</h2>
          <p className="text-sm text-slate-500">Manage all student records in one place.</p>
        </div>
        <button
          onClick={onAdd}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
        >
          <PlusIcon className="h-4 w-4" /> Add student
        </button>
      </div>

      <Card>
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <SearchIcon className="h-4 w-4" />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search students…"
              aria-label="Search by name, email, course or phone"
              className="block w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />
          </div>
          <div className="flex gap-3">
            <div className="relative min-w-0 flex-1 md:w-56 md:flex-none">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <FunnelIcon className="h-4 w-4" />
              </span>
              <select
                value={course}
                onChange={(e) => {
                  setCourse(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by course"
                className="block w-full cursor-pointer appearance-none truncate rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm text-slate-700 outline-none transition hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              >
                <option value="">All courses</option>
                {courses.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
                <ChevronDownIcon className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>

        {/* Body */}
        {loadError ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <p className="font-semibold text-slate-900">Couldn't load students</p>
            <p className="mt-1 mb-5 max-w-sm text-sm text-slate-500">{loadError}</p>
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            >
              <ArrowPathIcon className="h-4 w-4" /> Try again
            </button>
          </div>
        ) : loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex animate-pulse items-center gap-4">
                <div className="h-9 w-9 rounded-full bg-slate-200" />
                <div className="h-3 flex-1 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : !rows.length ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <UsersIcon className="h-6 w-6" />
            </span>
            <p className="font-semibold text-slate-900">{filtersActive ? 'No matching students' : 'No students yet'}</p>
            <p className="mt-1 text-sm text-slate-500">
              {filtersActive ? 'Try adjusting your search or filter.' : 'Click "Add student" to create the first record.'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500">
                  <tr>
                    <th className="w-12 px-4 py-3">#</th>
                    {COLUMNS.map((c) => (
                      <th key={c.key} className={`px-4 py-3 uppercase tracking-wider ${c.className ?? ''}`}>
                        {c.label}
                      </th>
                    ))}
                    <th className="px-4 py-3 text-right uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visible.map((s, i) => (
                    <tr key={s._id} className="transition hover:bg-slate-50">
                      <td className="px-4 py-3 text-slate-400 tabular-nums">{from + i}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={s.name} />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">{s.name}</p>
                            <p className="truncate text-xs text-slate-500">{s.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-slate-700">{s.age}</td>
                      <td className="px-4 py-3">
                        <CourseBadge course={s.course} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {s.phone || <span className="text-slate-300">—</span>}
                      </td>
                      <td className="hidden whitespace-nowrap px-4 py-3 text-slate-500 lg:table-cell">{formatDate(s.createdAt)}</td>
                      <td className="px-4 py-3">
                        <RowActions student={s} onEdit={onEdit} onDelete={onDelete} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile list */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {visible.map((s) => (
                <li key={s._id} className="flex items-start gap-3 p-4">
                  <Avatar name={s.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">{s.name}</p>
                    <p className="truncate text-xs text-slate-500">{s.email}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <CourseBadge course={s.course} />
                      <span>Age {s.age}</span>
                    </div>
                    {s.phone && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <PhoneIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        {s.phone}
                      </p>
                    )}
                  </div>
                  <RowActions student={s} onEdit={onEdit} onDelete={onDelete} />
                </li>
              ))}
            </ul>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row">
              <p className="text-sm text-slate-500">
                Showing <span className="font-medium text-slate-700">{from}</span>–
                <span className="font-medium text-slate-700">{to}</span> of{' '}
                <span className="font-medium text-slate-700">{rows.length}</span>
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(current - 1)}
                  disabled={current === 1}
                  aria-label="Previous page"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </button>
                {pageList(current, pageCount).map((n, i) =>
                  n === '…' ? (
                    <span key={`gap-${i}`} className="w-6 text-center text-sm text-slate-400">
                      …
                    </span>
                  ) : (
                    <button
                      key={n}
                      onClick={() => setPage(n)}
                      aria-label={`Page ${n}`}
                      aria-current={n === current ? 'page' : undefined}
                      className={`h-9 min-w-9 rounded-md px-2 text-sm font-medium ${
                        n === current ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {n}
                    </button>
                  )
                )}
                <button
                  onClick={() => setPage(current + 1)}
                  disabled={current === pageCount}
                  aria-label="Next page"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
