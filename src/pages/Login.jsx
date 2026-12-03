import { useState } from 'react';
import { adminLogin } from '../api/auth';
import { AlertIcon, CapIcon, CheckIcon, XIcon } from '../components/Icons';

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

function SignInForm({ onSubmit }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSubmit(email.trim(), password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {error && <ErrorBox>{error}</ErrorBox>}

      <div>
        <label htmlFor="signin-email" className="mb-1.5 block text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          id="signin-email"
          type="email"
          className={INPUT}
          autoComplete="username"
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@example.com"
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

export default function Login({ onLogin, notice, onDismissNotice }) {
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
          <p className="mt-4 text-slate-400">Add, update and track every student record from a single dashboard.</p>
        </div>
        <p className="relative text-xs text-slate-500">© {YEAR} EduAdmin</p>
      </div>

      {/* Form */}
      <div className="flex flex-1 items-start justify-center px-4 py-10 sm:px-6 lg:items-center">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500 text-white">
              <CapIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="font-bold leading-tight">EduAdmin</p>
              <p className="text-xs text-slate-500">Student Management</p>
            </div>
          </div>

          <h1 className="text-2xl font-semibold">Admin sign in</h1>
          <p className="mt-1 text-sm text-slate-500">Enter your admin credentials to manage student records.</p>

          {notice && (
            <div
              role="status"
              className={`mt-6 flex items-start gap-2 rounded-lg border p-3 text-sm ${
                notice.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
            >
              {notice.type === 'success' ? (
                <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span className="flex-1">{notice.message}</span>
              <button onClick={onDismissNotice} aria-label="Dismiss" className="opacity-60 hover:opacity-100">
                <XIcon className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="mt-8">
            <SignInForm onSubmit={async (email, password) => onLogin(await adminLogin(email, password))} />
          </div>
        </div>
      </div>
    </div>
  );
}
