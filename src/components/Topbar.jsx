import { initialsOf } from '../utils/format';
import { ChevronRightIcon, MenuIcon } from './Icons';

// Sign out lives in the sidebar (bottom), which is also the menu drawer on phones.
export default function Topbar({ title, onOpenMenu, username, roleLabel = 'Administrator' }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <button
        onClick={onOpenMenu}
        aria-label="Open menu"
        className="-ml-1 rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
      >
        <MenuIcon className="h-6 w-6" />
      </button>

      <div className="min-w-0 flex-1">
        <nav className="hidden items-center gap-1 text-xs text-slate-500 sm:flex" aria-label="Breadcrumb">
          <span>Home</span>
          <ChevronRightIcon className="h-3 w-3" />
          <span className="text-slate-700">{title}</span>
        </nav>
        <h1 className="truncate text-lg font-semibold text-slate-900">{title}</h1>
      </div>


      <div className="hidden h-8 w-px bg-slate-200 sm:block" />

      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-sm font-semibold text-white">
          {initialsOf(username)}
        </span>
        <div className="hidden leading-tight sm:block">
          <p className="text-sm font-medium text-slate-900">{username || 'Admin'}</p>
          <p className="text-xs text-slate-500">{roleLabel}</p>
        </div>
      </div>
    </header>
  );
}
