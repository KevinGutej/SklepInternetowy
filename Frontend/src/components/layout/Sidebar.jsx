import {
  Zap,
  LayoutGrid,
  Cable,
  Barcode,
  Calculator,
  FileText,
  ShoppingCart,
  UserCheck,
  Settings,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SideBarNavItems } from './SideBarNavItems';
import { SidebarUserCard } from './SidebarUserCard';

const INSTALLER_LINKS = [
  { to: '/', label: 'Pulpit główny', icon: LayoutGrid },
  { to: '/katalog', label: 'Katalog produktów', icon: Cable },
  { to: '/szybkie-sku', label: 'Szybkie SKU (Zamówienie)', icon: Barcode },
  { to: '/kalkulator', label: 'Kalkulator kabli & mocy', icon: Calculator },
  { to: '/kosztorysy', label: 'Kosztorysy i projekty', icon: FileText },
];

const SHOPPING_LINKS = [
  { to: '/koszyk', label: 'Mój koszyk', icon: ShoppingCart, badge: '3 poz.' },
  { to: '/strefa-b2b', label: 'Strefa B2B i faktury', icon: UserCheck },
  { to: '/ustawienia', label: 'Ustawienia konta', icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-64 flex-col justify-between border-r border-slate-200/80 bg-white">
      {/* Górna część: Logo + Sekcje nawigacji */}
      <div className="flex flex-col overflow-y-auto px-4 py-5">
        <Link to="/" className="mb-6 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-slate-900 shadow-2xs">
            <Zap className="h-5 w-5 fill-current" />
          </div>
          <div>
            <span className="block text-base font-extrabold tracking-tight text-slate-900">
              VOLTIX PRO
            </span>
            <span className="block text-[10px] font-medium tracking-wider text-slate-400 uppercase">
              Hurtownia Elektryczna B2B
            </span>
          </div>
        </Link>

        {/* Sekcja 1: Strefa Instalatora */}
        <div className="mb-6">
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Strefa Instalatora
          </p>
          <nav className="flex flex-col gap-1">
            {INSTALLER_LINKS.map((item) => (
              <SideBarNavItems key={item.to} {...item} />
            ))}
          </nav>
        </div>

        {/* Sekcja 2: Twoje Zakupy */}
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Twoje Zakupy
          </p>
          <nav className="flex flex-col gap-1">
            {SHOPPING_LINKS.map((item) => (
              <SideBarNavItems key={item.to} {...item} />
            ))}
          </nav>
        </div>
      </div>

      {/* Dół paska: Karta firmy */}
      <SidebarUserCard />
    </aside>
  );
}