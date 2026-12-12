import { useState } from 'react';
import {
  Package,
  ShoppingCart,
  Plus,
  Minus,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from 'lucide-react';

export function ProductCard({ product }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const priceNetto = Number(product.priceNetto || 0);
  const priceBrutto = priceNetto * 1.23;
  const stock = Number(product.stock ?? 0);

  const formatPrice = (value) =>
    value.toLocaleString('pl-PL', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const handleDecrease = () => {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
  };

  const handleIncrease = () => {
    if (stock > 0 && quantity < stock) {
      setQuantity((prev) => prev + 1);
    }
  };

  const handleAddToCart = () => {
    if (stock <= 0) return;
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md">
      {/* Górna sekcja: Kategoria + SKU + Stan magazynowy */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            {product.category || 'Asortyment ogólny'}
          </span>

          {product.sku && (
            <span className="font-mono text-[11px] font-medium text-slate-400">
              {product.sku}
            </span>
          )}
        </div>

        {/* Ikona / miniatura produktu */}
        <div className="my-4 flex h-28 items-center justify-center rounded-xl border border-slate-100 bg-gradient-to-br from-slate-50 to-slate-100/70 transition group-hover:from-amber-50/50 group-hover:to-slate-100">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-2xs transition group-hover:scale-105 group-hover:text-amber-600">
            <Package className="h-6 w-6" />
          </div>
        </div>

        {/* Nazwa produktu */}
        <h3 className="line-clamp-2 min-h-[2.75rem] text-sm font-bold leading-snug text-slate-900 group-hover:text-amber-700">
          {product.name}
        </h3>

        {/* Status dostępności w magazynie */}
        <div className="mt-2.5 flex items-center gap-1.5 text-xs">
          {stock > 15 ? (
            <span className="inline-flex items-center gap-1 font-medium text-emerald-600">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Dostępny ({stock} szt.)
            </span>
          ) : stock > 0 ? (
            <span className="inline-flex items-center gap-1 font-medium text-amber-600">
              <AlertTriangle className="h-3.5 w-3.5" />
              Ostatnie sztuki ({stock} szt.)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-medium text-rose-600">
              <XCircle className="h-3.5 w-3.5" />
              Brak w magazynie
            </span>
          )}
        </div>
      </div>

      {/* Dolna sekcja: Ceny + Licznik + Przycisk koszyka */}
      <div className="mt-4 border-t border-slate-100 pt-4">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="text-lg font-extrabold tracking-tight text-slate-900">
              {formatPrice(priceNetto)}{' '}
              <span className="text-xs font-semibold text-slate-500">
                zł netto
              </span>
            </p>
            <p className="text-[11px] text-slate-400">
              {formatPrice(priceBrutto)} zł brutto (z VAT 23%)
            </p>
          </div>
        </div>

        <div className="mt-3.5 flex items-center gap-2">
          {/* Selektor ilości */}
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={handleDecrease}
              disabled={stock <= 0 || quantity <= 1}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center text-xs font-bold text-slate-900">
              {stock > 0 ? quantity : 0}
            </span>
            <button
              type="button"
              onClick={handleIncrease}
              disabled={stock <= 0 || quantity >= stock}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-slate-900 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Przycisk Dodaj do koszyka */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={stock <= 0}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
              added
                ? 'bg-emerald-500 text-white'
                : 'bg-amber-400 text-slate-950 hover:bg-amber-500 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400'
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {added ? 'Dodano!' : 'Do koszyka'}
          </button>
        </div>
      </div>
    </div>
  );
}