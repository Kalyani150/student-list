import { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '../api/profile';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import Modal from '../components/Modal';
import StudentForm from '../components/StudentForm';
import { Avatar, Card, CourseBadge } from '../components/ui';
import {
  BookIcon,
  CalendarIcon,
  CheckIcon,
  HomeIcon,
  MailIcon,
  PencilIcon,
  PhoneIcon,
  UserIcon,
} from '../components/Icons';
import { StatCard } from './Dashboard';
import { formatDate } from '../utils/format';

// Same shell as the admin panel (sidebar + top bar), with the student's own pages.
const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: HomeIcon },
  { id: 'profile', label: 'My Profile', icon: UserIcon },
];
const TITLES = { dashboard: 'Dashboard', profile: 'My Profile' };

const monthYear = (iso) => (iso ? new Date(iso).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : '—');

function DetailRow({ icon: Icon, label, children }) {
  return (
    <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <div className="truncate text-sm font-medium text-slate-900">{children}</div>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="h-7 w-56 animate-pulse rounded bg-slate-200" />
      <div className="grid grid-cols-1 gap-3 min-[350px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-xl bg-white shadow-sm" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-xl bg-white shadow-sm" />
    </div>
  );
}

function StudentDashboard({ profile, onEdit, onNavigate }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">Welcome back, {profile.name.split(' ')[0]} 👋</h2>
          <p className="text-sm text-slate-500">Here's an overview of your student record.</p>
        </div>
        <button
          onClick={onEdit}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
        >
          <PencilIcon className="h-4 w-4" /> Edit profile
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 min-[350px]:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        <StatCard
          icon={BookIcon}
          label="My course"
          value={profile.course}
          valueClass="text-lg leading-snug break-words sm:text-xl"
          hint="Course you are enrolled in"
          tone="bg-indigo-50 text-indigo-600"
          action="View profile"
          onClick={() => onNavigate('profile')}
        />
        <StatCard
          icon={CalendarIcon}
          label="Age"
          value={profile.age}
          hint="Years, as on record"
          tone="bg-amber-50 text-amber-600"
          action="Update details"
          onClick={onEdit}
        />
        <StatCard
          icon={PhoneIcon}
          label="Phone"
          value={profile.phone}
          valueClass="text-lg leading-snug break-words sm:text-xl"
          hint="Your contact number"
          tone="bg-sky-50 text-sky-600"
          action="Update phone"
          onClick={onEdit}
        />
        <StatCard
          icon={UserIcon}
          label="Member since"
          value={monthYear(profile.createdAt)}
          valueClass="truncate text-lg sm:text-xl"
          hint={`Registered on ${formatDate(profile.createdAt)}`}
          tone="bg-emerald-50 text-emerald-600"
          action="View profile"
          onClick={() => onNavigate('profile')}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div>
              <h3 className="font-semibold text-slate-900">My details</h3>
              <p className="text-xs text-slate-500">What the college has on record for you</p>
            </div>
            <button
              onClick={onEdit}
              className="-my-1.5 -mr-2 inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 hover:text-indigo-500"
            >
              <PencilIcon className="h-4 w-4" /> Edit
            </button>
          </div>
          {/* Two columns on wider screens keeps the dashboard within one screen height */}
          <div className="-mb-px grid grid-cols-1 sm:grid-cols-2">
            <DetailRow icon={UserIcon} label="Full name">{profile.name}</DetailRow>
            <DetailRow icon={MailIcon} label="Email">{profile.email}</DetailRow>
            <DetailRow icon={PhoneIcon} label="Phone">{profile.phone}</DetailRow>
            <DetailRow icon={CalendarIcon} label="Age">{profile.age} years</DetailRow>
            <DetailRow icon={BookIcon} label="Course">
              <CourseBadge course={profile.course} />
            </DetailRow>
            <DetailRow icon={CalendarIcon} label="Member since">{formatDate(profile.createdAt)}</DetailRow>
          </div>
        </Card>

        <Card>
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h3 className="font-semibold text-slate-900">Account</h3>
            <p className="text-xs text-slate-500">Your sign-in and record history</p>
          </div>
          <div className="flex items-center gap-3 px-5 py-3">
            <Avatar name={profile.name} size="h-11 w-11 text-base" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{profile.name}</p>
              <p className="truncate text-xs text-slate-500">{profile.email}</p>
            </div>
          </div>
          <ul className="divide-y divide-slate-100 border-t border-slate-100 text-sm">
            <li className="flex justify-between gap-3 px-5 py-2.5">
              <span className="text-slate-500">Role</span>
              <span className="font-medium text-slate-900">Student</span>
            </li>
            <li className="flex justify-between gap-3 px-5 py-2.5">
              <span className="text-slate-500">Registered</span>
              <span className="font-medium text-slate-900">{formatDate(profile.createdAt)}</span>
            </li>
            <li className="flex justify-between gap-3 px-5 py-2.5">
              <span className="text-slate-500">Last updated</span>
              <span className="font-medium text-slate-900">{formatDate(profile.updatedAt)}</span>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}

function StudentProfile({ profile, onEdit }) {
  return (
    <Card>
      <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:p-6">
        <Avatar name={profile.name} size="h-16 w-16 text-xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xl font-semibold text-slate-900">{profile.name}</p>
          <p className="truncate text-sm text-slate-500">{profile.email}</p>
          <div className="mt-2">
            <CourseBadge course={profile.course} />
          </div>
        </div>
        <button
          onClick={onEdit}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
        >
          <PencilIcon className="h-4 w-4" /> Edit profile
        </button>
      </div>
      <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
        {[
          ['Full name', profile.name],
          ['Email address', profile.email],
          ['Phone', profile.phone],
          ['Age', `${profile.age} years`],
          ['Course', profile.course],
          ['Registered on', formatDate(profile.createdAt)],
        ].map(([label, value]) => (
          <div key={label} className="border-b border-slate-100 px-5 py-4 sm:px-6">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</dt>
            <dd className="mt-1 break-words text-sm font-medium text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="px-5 py-4 text-xs text-slate-500 sm:px-6">Last updated {formatDate(profile.updatedAt)}</p>
    </Card>
  );
}

export default function StudentPortal({ name, onLogout }) {
  const [page, setPage] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [toast, setToast] = useState('');

  const fetchProfile = () =>
    getProfile()
      .then(setProfile)
      .catch((err) => setError(err.message));
  const load = () => {
    setError('');
    fetchProfile();
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void fetchProfile(), []);

  const navigate = (to) => {
    setPage(to);
    window.scrollTo({ top: 0 });
  };

  const save = async (details) => {
    const updated = await updateProfile(details); // errors are shown inside the form
    setProfile(updated);
    setEditing(false);
    setToast('Profile updated successfully');
    setTimeout(() => setToast(''), 3000);
  };

  const displayName = profile?.name ?? name;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 antialiased">
      <Sidebar
        page={page}
        onNavigate={navigate}
        nav={NAV}
        roleLabel="Student"
        mobileOpen={menuOpen}
        onCloseMobile={() => setMenuOpen(false)}
        username={displayName}
        onLogout={onLogout}
      />

      <div className="lg:pl-64">
        <Topbar
          title={TITLES[page]}
          onOpenMenu={() => setMenuOpen(true)}
          username={displayName}
          roleLabel="Student"
          onLogout={onLogout}
        />

        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          {error ? (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between"
            >
              <span>{error}</span>
              <button onClick={load} className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-500">
                Try again
              </button>
            </div>
          ) : !profile ? (
            <Skeleton />
          ) : page === 'dashboard' ? (
            <StudentDashboard profile={profile} onEdit={() => setEditing(true)} onNavigate={navigate} />
          ) : (
            <StudentProfile profile={profile} onEdit={() => setEditing(true)} />
          )}
        </main>
      </div>

      {editing && profile && (
        <Modal
          title="Edit your profile"
          subtitle="Keep your details up to date"
          onClose={() => setEditing(false)}
          icon={
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <PencilIcon className="h-5 w-5" />
            </span>
          }
        >
          <StudentForm editing={profile} onSubmit={save} onCancel={() => setEditing(false)} />
        </Modal>
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-4 left-4 right-4 z-[60] flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-xl sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-sm"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500">
            <CheckIcon className="h-4 w-4" />
          </span>
          {toast}
        </div>
      )}
    </div>
  );
}
