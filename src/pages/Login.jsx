import { useState } from 'react';
import { adminLogin, forgotPassword, resetPassword, studentLogin, studentRegister } from '../api/auth';
import { AlertIcon, CapIcon, CheckIcon, XIcon } from '../components/Icons';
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
function SuccessBox({ children }) {
  return (
    <div role="status" className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

const PRIMARY_BTN =
  'flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60';

function SignInForm({ idLabel, idType, idPlaceholder, idAutoComplete, onSubmit, onForgot }) {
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
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="signin-password" className="block text-sm font-medium text-slate-700">
            Password
          </label>
          {onForgot && (
            <button type="button" onClick={onForgot} className="text-xs font-semibold text-indigo-600 hover:text-indigo-500">
              Forgot password?
            </button>
          )}
        </div>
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

// Step 1 of a reset: ask for the email and send the link.
function ForgotForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return setError('Please enter your email.');
    setBusy(true);
    setError('');
    try {
      setSent((await forgotPassword(email.trim())).message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (sent) return <SuccessBox>{sent}</SuccessBox>;

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {error && <ErrorBox>{error}</ErrorBox>}
      <div>
        <label htmlFor="forgot-email" className="mb-1.5 block text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          id="forgot-email"
          type="email"
          className={INPUT}
          autoComplete="email"
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>
      <button type="submit" disabled={busy} className={PRIMARY_BTN}>
        {busy ? 'Sending…' : 'Send reset link'}
      </button>
    </form>
  );
}

// Step 2: the page the emailed link opens (/reset-password?token=...).
function ResetForm({ token, onDone }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    if (confirm !== password) return setError('Passwords do not match.');
    setBusy(true);
    setError('');
    try {
      setDone((await resetPassword(token, password)).message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="space-y-5">
        <SuccessBox>{done}</SuccessBox>
        <button onClick={onDone} className={PRIMARY_BTN}>
          Go to sign in
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {error && <ErrorBox>{error}</ErrorBox>}
      <div>
        <label htmlFor="reset-password" className="mb-1.5 block text-sm font-medium text-slate-700">
          New password
        </label>
        <input
          id="reset-password"
          type="password"
          className={INPUT}
          autoComplete="new-password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
        />
      </div>
      <div>
        <label htmlFor="reset-confirm" className="mb-1.5 block text-sm font-medium text-slate-700">
          Confirm new password
        </label>
        <input
          id="reset-confirm"
          type="password"
          className={INPUT}
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Type it again"
        />
      </div>
      <button type="submit" disabled={busy} className={PRIMARY_BTN}>
        {busy ? 'Saving…' : 'Set new password'}
      </button>
    </form>
  );
}

const resetTokenFromUrl = () =>
  window.location.pathname.toLowerCase().startsWith('/reset-password')
    ? new URLSearchParams(window.location.search).get('token') || ''
    : null;

// The admin sign-in lives at its own address (/admin) and is not linked from the student page.
const isAdminPath = () => ['/admin', '/admin/'].includes(window.location.pathname.toLowerCase());

export default function Login({ onLogin, notice, onDismissNotice }) {
  const [role] = useState(() => (isAdminPath() ? 'admin' : 'student'));
  const [resetToken] = useState(resetTokenFromUrl);
  // 'login' | 'register' | 'forgot' | 'reset'
  const [studentView, setStudentView] = useState(() => (resetToken !== null ? 'reset' : 'login'));
  const view = role === 'admin' ? 'admin' : studentView;
  const registering = view === 'register';

  const goToSignIn = () => {
    window.history.replaceState(null, '', '/');
    setStudentView('login');
  };

  const TEXT = {
    admin: ['Admin sign in', 'Enter your admin credentials to manage student records.'],
    login: ['Student sign in', 'Sign in with the email you registered with.'],
    register: ['Create your student account', 'Fill in your details to register. You can update them later.'],
    forgot: ['Forgot your password?', "Enter your registered email and we'll send you a link to reset it."],
    reset: ['Choose a new password', 'Enter a new password for your student account.'],
  };
  const [heading, subheading] = TEXT[view];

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

          <h1 className="text-2xl font-semibold">{heading}</h1>
          <p className="mt-1 text-sm text-slate-500">{subheading}</p>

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
            {role === 'admin' && (
              <SignInForm
                key="admin"
                idLabel="Email"
                idType="email"
                idPlaceholder="admin@example.com"
                idAutoComplete="username"
                onSubmit={async (u, p) => onLogin(await adminLogin(u, p))}
              />
            )}

            {view === 'login' && (
              <>
                <SignInForm
                  key="student"
                  idLabel="Email"
                  idType="email"
                  idPlaceholder="you@example.com"
                  idAutoComplete="email"
                  onSubmit={async (email, p) => onLogin(await studentLogin(email, p))}
                  onForgot={() => setStudentView('forgot')}
                />
                <p className="mt-6 text-center text-sm text-slate-500">
                  New student?{' '}
                  <button onClick={() => setStudentView('register')} className="font-semibold text-indigo-600 hover:text-indigo-500">
                    Create an account
                  </button>
                </p>
              </>
            )}

            {view === 'forgot' && (
              <>
                <ForgotForm />
                <p className="mt-6 text-center text-sm text-slate-500">
                  Remembered it?{' '}
                  <button onClick={() => setStudentView('login')} className="font-semibold text-indigo-600 hover:text-indigo-500">
                    Back to sign in
                  </button>
                </p>
              </>
            )}

            {view === 'reset' &&
              (resetToken ? (
                <ResetForm token={resetToken} onDone={goToSignIn} />
              ) : (
                <div className="space-y-5">
                  <ErrorBox>This reset link is incomplete. Please request a new one.</ErrorBox>
                  <button onClick={() => setStudentView('forgot')} className={PRIMARY_BTN}>
                    Request a new link
                  </button>
                </div>
              ))}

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
