import { LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export function SidebarUserCard() {
  const { user, logout } = useAuthStore();

  if (!user) {
    return null;
  }

  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div className="mt-auto rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
          {initials || 'B2B'}
        </div>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-xs font-bold text-slate-900">
            {user.companyName}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] font-medium text-slate-500">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
            {user.email}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={logout}
        className="mt-3 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900"
      >
        <LogOut className="h-3.5 w-3.5" />
        Wyloguj
      </button>
    </div>
  );
}