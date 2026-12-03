import { useEffect, useState } from 'react';
import { getProfile, updateProfile } from '../api/profile';
import { Avatar, Card, CourseBadge } from '../components/ui';
import { BookIcon, CalendarIcon, CapIcon, CheckIcon, LogoutIcon, MailIcon, PencilIcon, PhoneIcon } from '../components/Icons';
import Modal from '../components/Modal';
import StudentForm from '../components/StudentForm';

const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : '—';

function Detail({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3 py-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
        <div className="mt-0.5 break-words text-sm font-medium text-slate-900">{children}</div>
      </div>
    </div>
  );
}

export default function StudentPortal({ name, onLogout }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getProfile()
      .then(setProfile)
      .catch((err) => setError(err.message));
  }, []);

  const save = async (details) => {
    const updated = await updateProfile(details); // errors are shown inside the form
    setProfile(updated);
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const displayName = profile?.name ?? name;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 antialiased">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center gap-3 px-4 sm:px-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500 text-white">
            <CapIcon className="h-5 w-5" />
          </span>
          <div className="flex-1 leading-tight">
            <p className="text-sm font-bold">EduAdmin</p>
            <p className="text-[11px] text-slate-500">Student Portal</p>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <LogoutIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl p-4 sm:p-6 lg:py-10">
        <h1 className="text-2xl font-semibold">Welcome, {displayName?.split(' ')[0]} 👋</h1>
        <p className="mt-1 text-sm text-slate-500">Here are the details the college has on record for you.</p>

        {error && (
          <div role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        )}

        {!profile && !error && (
          <Card className="mt-6 p-6">
            <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
            <div className="mt-4 h-4 w-64 animate-pulse rounded bg-slate-100" />
            <div className="mt-2 h-4 w-52 animate-pulse rounded bg-slate-100" />
          </Card>
        )}

        {profile && (
          <Card className="mt-6">
            <div className="flex flex-col gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-center">
              <Avatar name={profile.name} size="h-14 w-14 text-lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-lg font-semibold">{profile.name}</p>
                <div className="mt-1">
                  <CourseBadge course={profile.course} />
                </div>
              </div>
              <button
                onClick={() => setEditing(true)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
              >
                <PencilIcon className="h-4 w-4" />
                Edit profile
              </button>
            </div>

            <div className="grid grid-cols-1 divide-y divide-slate-100 px-6 sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0">
              <Detail icon={MailIcon} label="Email">{profile.email}</Detail>
              <Detail icon={PhoneIcon} label="Phone">{profile.phone}</Detail>
              <Detail icon={CalendarIcon} label="Age">{profile.age} years</Detail>
              <Detail icon={BookIcon} label="Course">{profile.course}</Detail>
            </div>

            <div className="border-t border-slate-200 px-6 py-4 text-xs text-slate-500">
              Registered on {formatDate(profile.createdAt)} · Last updated {formatDate(profile.updatedAt)}
            </div>
          </Card>
        )}
      </main>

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

      {saved && (
        <div
          role="status"
          className="fixed bottom-4 left-4 right-4 z-[60] flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-xl sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-sm"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500">
            <CheckIcon className="h-4 w-4" />
          </span>
          Profile updated successfully
        </div>
      )}
    </div>
  );
}
