import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Users, Bell, Tag } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

const API_URL = 'http://localhost:5000/api';

export function Topbar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [priceType, setPriceType] = useState('netto');

  const [isDbConnected, setIsDbConnected] = useState(false);
  const [products, setProducts] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const { user } = useAuthStore();
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const checkDbAndFetchData = async () => {
      try {
        const healthRes = await fetch(`${API_URL}/health`);
        const healthData = await healthRes.json();

        if (healthRes.ok && healthData.connected) {
          setIsDbConnected(true);

          const [productsRes, offersRes] = await Promise.all([
            fetch(`${API_URL}/products`),
            fetch(`${API_URL}/offers`),
          ]);

          if (productsRes.ok) {
            setProducts(await productsRes.json());
          }
          if (offersRes.ok) {
            setNotifications(await offersRes.json());
          }
        } else {
          setIsDbConnected(false);
          setProducts([]);
          setNotifications([]);
        }
      } catch {
        setIsDbConnected(false);
        setProducts([]);
        setNotifications([]);
      }
    };

    checkDbAndFetchData();
    const interval = setInterval(checkDbAndFetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const trimmedQuery = query.trim().toLowerCase();

  const startsWithMatches = trimmedQuery
    ? products.filter((item) =>
        item.name.toLowerCase().startsWith(trimmedQuery)
      )
    : [];

  const matchingProducts = trimmedQuery
    ? startsWithMatches.length > 0
      ? startsWithMatches
      : products.filter((item) =>
          item.name.toLowerCase().includes(trimmedQuery)
        )
    : [];

  const handleSelect = (product) => {
    setQuery(product.name);
    setSelectedProduct(product);
  };

  const handleClear = () => {
    setQuery('');
    setSelectedProduct(null);
  };

  const markAllAsRead = async () => {
    try {
      const res = await fetch(`${API_URL}/offers/read-all`, {
        method: 'PATCH',
      });
      if (res.ok) {
        setNotifications(await res.json());
      }
    } catch {
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    }
  };

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-6 py-3.5">
      {/* Lewa strona: Wyszukiwarka produktów z bazy MongoDB */}
      <div className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelectedProduct(null);
          }}
          placeholder="Wpisz nazwę produktu..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder-slate-400 focus:border-amber-400 focus:bg-white focus:outline-none"
        />

        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {trimmedQuery && !selectedProduct && (
          <div className="absolute left-0 right-0 top-full mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
            {!isDbConnected ? (
              <p className="px-4 py-3 text-sm text-red-600">
                Brak połączenia z bazą danych.
              </p>
            ) : matchingProducts.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {matchingProducts.map((product) => (
                  <li key={product._id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(product)}
                      className="w-full px-4 py-2.5 text-left text-sm text-slate-800 hover:bg-amber-50"
                    >
                      {product.name}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-3 text-sm text-slate-500">
                Brak produktu o takiej nazwie w bazie.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Prawa strona: Status bazy + Netto/Brutto + Ikonka konta / Dzwonek / Pomoc */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2">
          <span
            className={`h-2.5 w-2.5 rounded-full transition-colors ${
              isDbConnected ? 'bg-emerald-600' : 'bg-red-600'
            }`}
          />
          <div className="leading-tight">
            <p className="text-xs font-bold text-slate-900">Magazyn Główny:</p>
            <p
              className={`text-[11px] font-medium ${
                isDbConnected ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              Dostępny
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPriceType('netto')}
          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            priceType === 'netto'
              ? 'border-slate-400 bg-slate-200 text-slate-900'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          Cena netto {priceType === 'netto' && '(wybrany)'}
        </button>

        <button
          type="button"
          onClick={() => setPriceType('brutto')}
          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            priceType === 'brutto'
              ? 'border-slate-400 bg-slate-200 text-slate-900'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          Cena brutto {priceType === 'brutto' && '(wybrany)'}
        </button>

        {/* Prawy kafelek */}
        <div className="relative flex items-center gap-3.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 shadow-2xs">
          {user ? (
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 shrink-0 text-slate-500" />
              <div className="leading-tight">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-bold text-slate-900">
                    {user.companyName}
                  </p>
                  <span className="h-1 w-1 rounded-full bg-slate-900" />
                </div>
                <p className="text-[11px] text-slate-500">
                  Zalogowany: {user.firstName} {user.lastName}
                </p>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/rejestracja')}
              className="rounded-lg p-1.5 text-slate-600 transition hover:bg-amber-50 hover:text-amber-600"
              title="Utwórz konto"
            >
              <Users className="h-5 w-5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsNotifOpen((prev) => !prev)}
            className="relative rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100"
            title="Powiadomienia i oferty"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          <div className="border-l border-slate-200 pl-3 leading-tight">
            <p className="text-[11px] text-slate-400">Pomoc:</p>
            <p className="text-xs font-bold text-slate-900">801 400 500</p>
          </div>

          {isNotifOpen && (
            <div className="absolute right-0 top-full z-30 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5">
                <span className="text-xs font-bold text-slate-900">
                  Powiadomienia i oferty ({unreadCount})
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="text-[11px] font-semibold text-amber-600 hover:text-amber-700"
                  >
                    Oznacz jako przeczytane
                  </button>
                )}
              </div>

              {!isDbConnected ? (
                <p className="px-4 py-4 text-xs text-red-600">
                  Brak połączenia z bazą danych.
                </p>
              ) : notifications.length > 0 ? (
                <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                  {notifications.map((item) => (
                    <li
                      key={item._id}
                      className={`px-4 py-3 text-left transition ${
                        item.unread ? 'bg-amber-50/40' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <Tag className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-600">
                            {item.description}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            {item.timeLabel}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-4 text-xs text-slate-500">
                  Brak aktywnych ofert w bazie.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}