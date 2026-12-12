import { NavLink } from 'react-router-dom';

export function SideBarNavItems({ to, icon: Icon, label, badge }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
          isActive
            ? 'border border-amber-200/80 bg-amber-50 font-semibold text-slate-900 shadow-2xs'
            : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <div className="flex items-center gap-3">
            <Icon
              className={`h-4 w-4 shrink-0 transition-colors ${
                isActive
                  ? 'text-amber-600'
                  : 'text-slate-400 group-hover:text-slate-700'
              }`}
            />
            <span>{label}</span>
          </div>

          {badge && (
            <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
              {badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}