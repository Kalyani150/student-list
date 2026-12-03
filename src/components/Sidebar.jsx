import { initialsOf } from '../utils/format';
import { CapIcon, HomeIcon, LogoutIcon, UsersIcon, XIcon } from './Icons';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: HomeIcon },
  { id: 'students', label: 'Students', icon: UsersIcon },
];

function NavContent({ page, onNavigate, studentCount, onClose, username, onLogout, nav = NAV, roleLabel = 'Administrator' }) {
  return (
    <div className="flex h-full flex-col bg-slate-900 text-slate-300">
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500 text-white">
          <CapIcon className="h-5 w-5" />
        </span>
        <div className="flex-1">
          <p className="text-sm font-bold leading-tight text-white">EduAdmin</p>
          <p className="text-[11px] text-slate-400">Student Management</p>
        </div>
        {onClose && (
          <button onClick={onClose} aria-label="Close menu" className="rounded-md p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden">
            <XIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Main menu</p>
        {nav.map(({ id, label, icon: Icon }) => {
          const active = page === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              aria-current={active ? 'page' : undefined}
              className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />
              <span className="flex-1 text-left">{label}</span>
              {id === 'students' && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    active ? 'bg-white/20 text-white' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {studentCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-lg bg-white/5 p-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 text-sm font-semibold text-white">
            {initialsOf(username)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{username || 'Admin'}</p>
            <p className="truncate text-xs text-slate-400">{roleLabel}</p>
          </div>
          <button
            onClick={onLogout}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-md p-2 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <LogoutIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar({ page, onNavigate, studentCount, mobileOpen, onCloseMobile, username, onLogout, nav, roleLabel }) {
  return (
    <>
      {/* Desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <NavContent page={page} onNavigate={onNavigate} studentCount={studentCount} username={username} onLogout={onLogout} nav={nav} roleLabel={roleLabel} />
      </aside>

      {/* Mobile off-canvas */}
      <div className={`fixed inset-0 z-50 lg:hidden ${mobileOpen ? '' : 'pointer-events-none'}`}>
        <div
          onClick={onCloseMobile}
          className={`absolute inset-0 bg-slate-900/50 transition-opacity ${mobileOpen ? 'opacity-100' : 'opacity-0'}`}
        />
        <aside
          className={`absolute inset-y-0 left-0 w-64 transition-transform duration-200 ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <NavContent
            page={page}
            onNavigate={(id) => {
              onNavigate(id);
              onCloseMobile();
            }}
            studentCount={studentCount}
            onClose={onCloseMobile}
            username={username}
            onLogout={onLogout}
            nav={nav}
            roleLabel={roleLabel}
          />
        </aside>
      </div>
    </>
  );
}
