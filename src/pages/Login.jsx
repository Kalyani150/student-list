import { useState } from 'react';
import { adminLogin, studentLogin, studentRegister } from '../api/auth';
import { AlertIcon, CapIcon } from '../components/Icons';
import StudentForm from '../components/StudentForm';

const YEAR = new Date().getFullYear();

const INPUT =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

function ErrorBox({ children }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
      <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

// Shared sign-in form: admin uses a username, students use their email.
function SignInForm({ idLabel, idType, idPlaceholder, idAutoComplete, onSubmit }) {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!id.trim() || !password) {
      setError(`Please enter your ${idLabel.toLowerCase()} and password.`);
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSubmit(id.trim(), password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {error && <ErrorBox>{error}</ErrorBox>}

      <div>
        <label htmlFor="signin-id" className="mb-1.5 block text-sm font-medium text-slate-700">
          {idLabel}
        </label>
        <input
          id="signin-id"
          type={idType}
          className={INPUT}
          autoComplete={idAutoComplete}
          autoFocus
          value={id}
          onChange={(e) => setId(e.target.value)}
          placeholder={idPlaceholder}
        />
      </div>

      <div>
        <label htmlFor="signin-password" className="mb-1.5 block text-sm font-medium text-slate-700">
          Password
        </label>
        <div className="relative">
          <input
            id="signin-password"
            type={showPassword ? 'text' : 'password'}
            className={`${INPUT} pr-16`}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute inset-y-0 right-0 px-3 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}

const TABS = [
  { id: 'student', label: 'Student' },
  { id: 'admin', label: 'Admin' },
];

export default function Login({ onLogin }) {
  const [role, setRole] = useState('student');
  const [studentView, setStudentView] = useState('login'); // 'login' | 'register'
  const registering = role === 'student' && studentView === 'register';

  const heading = role === 'admin' ? 'Admin sign in' : registering ? 'Create your student account' : 'Student sign in';
  const subheading =
    role === 'admin'
      ? 'Enter your admin credentials to manage student records.'
      : registering
        ? 'Fill in your details to register. You can update them later.'
        : 'Sign in with the email you registered with.';

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900 antialiased">
      {/* Brand panel (desktop) */}
      <div className="relative hidden w-5/12 flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500">
            <CapIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="font-bold leading-tight">EduAdmin</p>
            <p className="text-xs text-slate-400">Student Management</p>
          </div>
        </div>
        <div className="relative max-w-md">
          <h2 className="text-3xl font-semibold leading-tight">Every student record, in one place.</h2>
          <p className="mt-4 text-slate-400">
            Students register and keep their own details up to date. Admins manage every record from a single dashboard.
          </p>
        </div>
        <p className="relative text-xs text-slate-500">© {YEAR} EduAdmin</p>
      </div>

      {/* Forms */}
      <div className="flex flex-1 items-start justify-center px-4 py-10 sm:px-6 lg:items-center">
        <div className={`w-full ${registering ? 'max-w-xl' : 'max-w-sm'}`}>
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500 text-white">
              <CapIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="font-bold leading-tight">EduAdmin</p>
              <p className="text-xs text-slate-500">Student Management</p>
            </div>
          </div>

          <div role="tablist" aria-label="Sign in as" className="mb-8 grid grid-cols-2 rounded-lg bg-slate-200/70 p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={role === t.id}
                onClick={() => setRole(t.id)}
                className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                  role === t.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <h1 className="text-2xl font-semibold">{heading}</h1>
          <p className="mt-1 text-sm text-slate-500">{subheading}</p>

          <div className="mt-8">
            {role === 'admin' && (
              <SignInForm
                key="admin"
                idLabel="Username"
                idType="text"
                idPlaceholder="admin"
                idAutoComplete="username"
                onSubmit={async (u, p) => onLogin(await adminLogin(u, p))}
              />
            )}

            {role === 'student' && !registering && (
              <>
                <SignInForm
                  key="student"
                  idLabel="Email"
                  idType="email"
                  idPlaceholder="you@example.com"
                  idAutoComplete="email"
                  onSubmit={async (email, p) => onLogin(await studentLogin(email, p))}
                />
                <p className="mt-6 text-center text-sm text-slate-500">
                  New student?{' '}
                  <button onClick={() => setStudentView('register')} className="font-semibold text-indigo-600 hover:text-indigo-500">
                    Create an account
                  </button>
                </p>
              </>
            )}

            {registering && (
              <>
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <StudentForm
                    withPassword
                    submitLabel="Create account"
                    onSubmit={async (details) => onLogin(await studentRegister(details))}
                  />
                </div>
                <p className="mt-6 text-center text-sm text-slate-500">
                  Already registered?{' '}
                  <button onClick={() => setStudentView('login')} className="font-semibold text-indigo-600 hover:text-indigo-500">
                    Sign in
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
