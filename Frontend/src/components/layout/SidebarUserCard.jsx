import { LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SidebarUserCard({
  companyName = 'Elektro-Montaż Sp. z o.o.',
  discount = 22,
}) {
  return (
    <div className="border-t border-slate-200/80 p-4">
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-white">
            EM
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-800">
              {companyName}
            </p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-medium text-amber-700">
                Rabat: -{discount}%
              </span>
            </div>
          </div>
        </div>

        <Link
          to="/login"
          className="mt-3 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-white hover:text-slate-900"
        >
          <LogOut className="h-3.5 w-3.5 text-slate-400" />
          <span>Wyloguj</span>
        </Link>
      </div>
    </div>
  );
}