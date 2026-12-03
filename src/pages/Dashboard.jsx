import { useMemo } from 'react';
import { BookIcon, CalendarIcon, PlusIcon, UsersIcon, ChevronRightIcon, PhoneIcon } from '../components/Icons';
import { Avatar, Card, CourseBadge } from '../components/ui';
import { formatDate } from '../utils/format';

export function StatCard({ icon: Icon, label, value, hint, tone, onClick, action, valueClass = 'text-2xl sm:text-3xl' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label}: ${value}. ${action}`}
      className="group flex flex-col rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 sm:p-5"
    >
      {/* Narrow cards (2-up on phones): icon on top. Wider cards: icon on the right. */}
      <div className="flex w-full flex-col-reverse items-start gap-3 sm:flex-row sm:justify-between">
        <div className="w-full min-w-0">
          <p className="truncate text-xs font-medium text-slate-500 sm:text-sm">{label}</p>
          <p className={`mt-1 truncate font-bold tracking-tight text-slate-900 sm:mt-2 ${valueClass}`}>{value}</p>
        </div>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-11 sm:w-11 ${tone}`}>
          <Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5" />
        </span>
      </div>
      <p className="mt-1.5 text-[11px] leading-snug text-slate-500 sm:mt-3 sm:truncate sm:text-xs">{hint}</p>
      <span className="mt-2.5 inline-flex items-center gap-1 border-t border-slate-100 pt-2.5 text-xs font-medium text-indigo-600 sm:mt-3 sm:pt-3">
        {action}
        <ChevronRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </button>
  );
}

export default function Dashboard({ students, loading, onAdd, onNavigate }) {
  const stats = useMemo(() => {
    const byCourse = new Map();
    for (const s of students) {
      const key = s.course.trim();
      byCourse.set(key, (byCourse.get(key) ?? 0) + 1);
    }
    const courses = [...byCourse.entries()].sort((a, b) => b[1] - a[1]);
    const avgAge = students.length
      ? (students.reduce((sum, s) => sum + s.age, 0) / students.length).toFixed(1)
      : '—';
    const withPhone = students.filter((s) => s.phone).length;
    return { courses, avgAge, withPhone };
  }, [students]);

  const v = (x) => (loading ? '…' : x);
  const recent = students.slice(0, 5);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">Welcome back, Admin 👋</h2>
          <p className="text-sm text-slate-500">Here's an overview of your student records.</p>
        </div>
        <button
          onClick={onAdd}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
        >
          <PlusIcon className="h-4 w-4" /> Add student
        </button>
      </div>

      {/* Cards per row: 4 (≥1280px) → 3 (1024–1279px) → 2 (350–1023px) → 1 (<350px) */}
      <div className="grid grid-cols-1 gap-3 min-[350px]:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        <StatCard
          icon={UsersIcon}
          label="Total students"
          value={v(students.length)}
          hint="Records in the database"
          tone="bg-indigo-50 text-indigo-600"
          action="View students"
          onClick={() => onNavigate('students')}
        />
        <StatCard
          icon={BookIcon}
          label="Courses"
          value={v(stats.courses.length)}
          hint="Distinct courses enrolled"
          tone="bg-emerald-50 text-emerald-600"
          action="View students"
          onClick={() => onNavigate('students')}
        />
        <StatCard
          icon={CalendarIcon}
          label="Average age"
          value={v(stats.avgAge)}
          hint="Across all students"
          tone="bg-amber-50 text-amber-600"
          action="Sort by age"
          onClick={() => onNavigate('students', { sort: { key: 'age', dir: 'asc' } })}
        />
        <StatCard
          icon={PhoneIcon}
          label="With phone"
          value={v(stats.withPhone)}
          hint="Students with a contact number"
          tone="bg-sky-50 text-sky-600"
          action="View contacts"
          onClick={() => onNavigate('students')}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h3 className="font-semibold text-slate-900">Recently added</h3>
              <p className="text-xs text-slate-500">Latest 5 student records</p>
            </div>
            <button onClick={() => onNavigate('students')} className="-my-1.5 -mr-2 inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 hover:text-indigo-500">
              View all <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>
          {loading ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-10 animate-pulse rounded bg-slate-100" />
              ))}
            </div>
          ) : recent.length ? (
            <ul className="divide-y divide-slate-100">
              {recent.map((s) => (
                <li key={s._id} className="flex items-center gap-3 px-5 py-3">
                  <Avatar name={s.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{s.name}</p>
                    <p className="truncate text-xs text-slate-500">{s.email}</p>
                  </div>
                  <div className="hidden sm:block">
                    <CourseBadge course={s.course} />
                  </div>
                  <span className="hidden w-24 text-right text-xs text-slate-500 md:block">{formatDate(s.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-slate-500">No students yet.</p>
          )}
        </Card>

        <Card>
          <div className="border-b border-slate-200 px-5 py-4">
            <h3 className="font-semibold text-slate-900">Students by course</h3>
            <p className="text-xs text-slate-500">Click a course to see its students</p>
          </div>
          {stats.courses.length ? (
            <ul className="divide-y divide-slate-100">
              {stats.courses.slice(0, 6).map(([course, count]) => (
                <li key={course}>
                  <button
                    onClick={() => onNavigate('students', { course })}
                    title={`View ${course} students`}
                    className="group flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition hover:bg-slate-50"
                  >
                    <span className="truncate text-sm text-slate-700 group-hover:text-indigo-600">{course}</span>
                    <span className="flex shrink-0 items-center gap-2 text-sm font-semibold tabular-nums text-slate-900">
                      <span>
                        {count}
                        <span className="ml-1.5 text-xs font-normal text-slate-500">
                          ({Math.round((count / students.length) * 100)}%)
                        </span>
                      </span>
                      <ChevronRightIcon className="h-4 w-4 text-slate-300 group-hover:text-indigo-500" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-slate-500">{loading ? 'Loading…' : 'No data yet.'}</p>
          )}
        </Card>
      </div>
    </div>
  );
}
