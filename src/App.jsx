import { useCallback, useEffect, useRef, useState } from 'react';
import Login from './pages/Login';
import StudentPortal from './pages/StudentPortal';
import SignOutDialog from './components/SignOutDialog';
import { clearSession, getSession } from './api/auth';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Modal from './components/Modal';
import StudentForm from './components/StudentForm';
import ConfirmDialog from './components/ConfirmDialog';
import { CheckIcon, PencilIcon, PlusIcon, XIcon } from './components/Icons';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import { createStudent, deleteStudent, getStudents, updateStudent } from './api/students';

const TITLES = { dashboard: 'Dashboard', students: 'Students' };

function AdminPanel({ username, onLogout }) {
  // nav.params can pre-set filters on the target page, e.g. { course: 'MBA' }; nav.id remounts it fresh
  const [nav, setNav] = useState({ page: 'dashboard', params: {}, id: 0 });
  const page = nav.page;
  const navigate = (to, params = {}) => {
    setNav((n) => ({ page: to, params, id: n.id + 1 }));
    window.scrollTo({ top: 0 });
  };
  const [menuOpen, setMenuOpen] = useState(false);

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // form: null (closed) | { mode: 'add' } | { mode: 'edit', student }
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = (message, type = 'success') => {
    const id = Date.now();
    setToast({ message, type, id });
    setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 3000);
  };

  const fetchStudents = useCallback(
    () =>
      getStudents()
        .then((data) => setStudents(data))
        .catch((err) => setLoadError(err.message))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Re-sync when the user comes back to the tab, so the page never works with
  // records (ids) that changed on the server in the meantime.
  useEffect(() => {
    const onVisible = () => document.visibilityState === 'visible' && fetchStudents();
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [fetchStudents]);

  // The record was deleted/replaced on the server: reload the list and explain.
  const handleMissing = () => {
    setForm(null);
    setToDelete(null);
    fetchStudents();
    notify('This student no longer exists. The list has been refreshed — please try again.', 'error');
  };

  const retry = () => {
    setLoading(true);
    setLoadError('');
    fetchStudents();
  };

  const closeForm = useCallback(() => setForm(null), []);
  const cancelDelete = useCallback(() => setToDelete(null), []);

  // Errors thrown here propagate to StudentForm, which shows them inline.
  const handleSubmit = async (data) => {
    if (form.mode === 'edit') {
      let updated;
      try {
        updated = await updateStudent(form.student._id, data);
      } catch (err) {
        if (err.status === 404) return handleMissing();
        throw err;
      }
      setStudents((list) => list.map((s) => (s._id === updated._id ? updated : s)));
      notify('Student updated successfully');
    } else {
      const created = await createStudent(data);
      setStudents((list) => [created, ...list]);
      notify('Student added successfully');
    }
    setForm(null);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteStudent(toDelete._id);
      setStudents((list) => list.filter((s) => s._id !== toDelete._id));
      notify('Student deleted');
      setToDelete(null);
    } catch (err) {
      if (err.status === 404) handleMissing();
      else notify(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const openAdd = () => setForm({ mode: 'add' });
  const openEdit = (student) => setForm({ mode: 'edit', student });

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 antialiased">
      <Sidebar
        page={page}
        onNavigate={(to) => navigate(to)}
        studentCount={students.length}
        mobileOpen={menuOpen}
        onCloseMobile={() => setMenuOpen(false)}
        username={username}
        onLogout={onLogout}
      />

      <div className="lg:pl-64">
        <Topbar title={TITLES[page]} onOpenMenu={() => setMenuOpen(true)} username={username} onLogout={onLogout} />

        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          {page === 'dashboard' && (
            <Dashboard students={students} loading={loading} onAdd={openAdd} onNavigate={navigate} />
          )}
          {page === 'students' && (
            <Students
              key={nav.id}
              initial={nav.params}
              students={students}
              loading={loading}
              loadError={loadError}
              onRetry={retry}
              onAdd={openAdd}
              onEdit={openEdit}
              onDelete={setToDelete}
            />
          )}

          {loadError && page !== 'students' && (
            <div role="alert" className="mt-6 flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between">
              <span>{loadError}</span>
              <button onClick={retry} className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-500">
                Try again
              </button>
            </div>
          )}
        </main>
      </div>

      {form && (
        <Modal
          title={form.mode === 'edit' ? 'Edit student' : 'Add new student'}
          subtitle={form.mode === 'edit' ? `Update details for ${form.student.name}` : 'Fill in the student details below'}
          onClose={closeForm}
          icon={
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                form.mode === 'edit' ? 'bg-amber-100 text-amber-700' : 'bg-indigo-100 text-indigo-600'
              }`}
            >
              {form.mode === 'edit' ? <PencilIcon className="h-5 w-5" /> : <PlusIcon className="h-5 w-5" />}
            </span>
          }
        >
          <StudentForm
            key={form.student?._id ?? 'new'}
            editing={form.student}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog student={toDelete} busy={deleting} onConfirm={confirmDelete} onCancel={cancelDelete} />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-4 left-4 right-4 z-[60] flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-xl sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-sm"
        >
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
              toast.type === 'error' ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
          >
            {toast.type === 'error' ? <XIcon className="h-4 w-4" /> : <CheckIcon className="h-4 w-4" />}
          </span>
          <span className="flex-1">{toast.message}</span>
          <button onClick={() => setToast(null)} aria-label="Dismiss" className="text-slate-400 hover:text-white">
            <XIcon className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(getSession);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [notice, setNotice] = useState(null); // { type: 'success' | 'info', message } shown on the login page
  const signingOut = useRef(false);

  // Fires for a deliberate sign-out and for any 401 from the API (expired session).
  useEffect(() => {
    const onLogout = () => {
      if (!signingOut.current) setNotice({ type: 'info', message: 'Your session has expired. Please sign in again.' });
      signingOut.current = false;
      setConfirmSignOut(false);
      setSession(null);
    };
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, []);

  const askSignOut = useCallback(() => setConfirmSignOut(true), []);
  const cancelSignOut = useCallback(() => setConfirmSignOut(false), []);
  const signOut = () => {
    signingOut.current = true;
    setNotice({ type: 'success', message: 'You have been signed out successfully.' });
    clearSession();
    window.scrollTo({ top: 0 });
  };

  const signIn = (s) => {
    setNotice(null);
    setSession(s);
  };

  if (!session) return <Login onLogin={signIn} notice={notice} onDismissNotice={() => setNotice(null)} />;

  return (
    <>
      {session.role === 'student' ? (
        <StudentPortal name={session.name} onLogout={askSignOut} />
      ) : (
        <AdminPanel username={session.name} onLogout={askSignOut} />
      )}
      {confirmSignOut && <SignOutDialog onConfirm={signOut} onCancel={cancelSignOut} />}
    </>
  );
}
