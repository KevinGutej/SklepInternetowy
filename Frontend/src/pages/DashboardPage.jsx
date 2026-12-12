import { useState, useEffect, useMemo } from 'react';
import {
  Zap,
  PackageCheck,
  Truck,
  ShieldCheck,
  Search,
  Layers,
  RefreshCw,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { ProductCard } from '../components/catalog/ProductCard';

const API_URL = 'http://localhost:5000/api';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Wszystkie');
  const [filterText, setFilterText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/products`);
      if (!res.ok) {
        throw new Error('Błąd pobierania produktów z serwera.');
      }
      const data = await res.json();
      setProducts(data);
    } catch {
      setError('Nie udało się pobrać produktów z bazy danych. Sprawdź backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Wyciągamy unikalne kategorie prosto z produktów w bazie
  const categories = useMemo(() => {
    const unique = new Set(
      products.map((p) => p.category).filter(Boolean)
    );
    return ['Wszystkie', ...Array.from(unique)];
  }, [products]);

  // Filtrowanie produktów po wybranej kategorii i wpisanej frazie
  const visibleProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'Wszystkie' ||
        product.category === selectedCategory;

      const q = filterText.trim().toLowerCase();
      const matchesText =
        !q ||
        product.name?.toLowerCase().includes(q) ||
        product.sku?.toLowerCase().includes(q) ||
        product.category?.toLowerCase().includes(q);

      return matchesCategory && matchesText;
    });
  }, [products, selectedCategory, filterText]);

  return (
    <div className="space-y-6">
      {/* Górny baner powitalny hurtowni */}
      <section className="relative overflow-hidden rounded-2xl bg-slate-900 p-6 text-white shadow-sm sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-400">
              <Zap className="h-3.5 w-3.5" />
              Hurtownia Elektryczna B2B • Oferta magazynowa
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {user
                ? `Witaj, ${user.firstName}!`
                : 'Profesjonalna hurtownia elektryczna'}
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Aktualne stany magazynowe i ceny hurtowe pobierane bezpośrednio z
              naszej bazy produktów. Wybierz potrzebny asortyment i zamów z
              wysyłką w 24h.
            </p>
          </div>

          {/* 3 szybkie atuty hurtowni */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-auto">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xs">
              <PackageCheck className="h-5 w-5 text-amber-400" />
              <p className="mt-2 text-lg font-bold text-white">
                {products.length} poz.
              </p>
              <p className="text-[11px] text-slate-400">Dostępnych w bazie</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xs">
              <Truck className="h-5 w-5 text-emerald-400" />
              <p className="mt-2 text-lg font-bold text-white">24h</p>
              <p className="text-[11px] text-slate-400">Wysyłka z magazynu</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xs">
              <ShieldCheck className="h-5 w-5 text-sky-400" />
              <p className="mt-2 text-lg font-bold text-white">100% B2B</p>
              <p className="text-[11px] text-slate-400">Faktura VAT 23%</p>
            </div>
          </div>
        </div>
      </section>

      {/* Nagłówek sekcji produktów + filtry kategorii */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/20 text-amber-600">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Wszystkie produkty w magazynie
              </h2>
              <p className="text-xs text-slate-500">
                Wyświetlono {visibleProducts.length} z {products.length} produktów
              </p>
            </div>
          </div>

          {/* Szybki filtr po nazwie/SKU + przycisk odświeżenia */}
          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filtruj po nazwie lub SKU..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder-slate-400 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={fetchProducts}
              title="Odśwież produkty z bazy"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Pigułki kategorii */}
        {categories.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-slate-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}

        {/* Siatka produktów / stany ładowania / brak produktów */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="h-4 w-24 rounded bg-slate-100" />
                <div className="my-4 h-28 rounded-xl bg-slate-100" />
                <div className="h-4 w-3/4 rounded bg-slate-100" />
                <div className="mt-2 h-4 w-1/2 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-6 text-center">
            <p className="text-sm font-semibold text-rose-700">{error}</p>
            <button
              type="button"
              onClick={fetchProducts}
              className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
            >
              Spróbuj ponownie
            </button>
          </div>
        ) : visibleProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-bold text-slate-900">
              Brak produktów do wyświetlenia
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Dodaj produkty do kolekcji products w MongoDB Atlas lub zmień
              filtry wyszukiwania.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}