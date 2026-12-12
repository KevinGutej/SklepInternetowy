import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function MainLayout() {
  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      <Sidebar />

      <div className="pl-64">
        <Topbar />
        <main className="mx-auto max-w-[1440px] p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}