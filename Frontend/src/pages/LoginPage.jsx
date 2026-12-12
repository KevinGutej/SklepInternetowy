import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { validateLoginForm } from '../validation/authValidation';

const API_URL = 'http://localhost:5000/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();

  const registeredEmail = location.state?.registeredEmail || '';
  const [email, setEmail] = useState(registeredEmail);
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const allErrors = validateLoginForm({ email, password });

  const getFieldError = (fieldName) => {
    if (!submitted && !touched[fieldName]) return '';
    return allErrors[fieldName] || '';
  };

  const getInputClasses = (fieldName) => {
    if (getFieldError(fieldName)) {
      return 'w-full rounded-xl border border-rose-400 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 ring-2 ring-rose-500/15 transition focus:border-rose-500 focus:outline-none';
    }
    return 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-amber-400 focus:bg-white focus:outline-none';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError('');

    if (Object.keys(allErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.message || 'Błędne dane logowania.');
      } else {
        login(data.user);
        navigate('/');
      }
    } catch {
      setServerError('Brak połączenia z serwerem backendu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
            <LogIn className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Zaloguj się</h1>
            <p className="text-xs text-slate-500">
              Strefa klienta B2B VOLTIX PRO
            </p>
          </div>
        </div>

        {registeredEmail && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700">
            Konto zostało założone! Zaloguj się podanym hasłem.
          </div>
        )}

        {serverError && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Adres e-mail
            </label>
            <input
              type="text"
              name="email"
              maxLength={100}
              autoComplete="off"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
              placeholder="biuro@firma.pl"
              className={getInputClasses('email')}
            />
            {getFieldError('email') && (
              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{getFieldError('email')}</span>
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Hasło
            </label>
            <input
              type="password"
              name="password"
              maxLength={64}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
              placeholder="••••••••"
              className={getInputClasses('password')}
            />
            {getFieldError('password') && (
              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{getFieldError('password')}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-500 disabled:opacity-60"
          >
            {loading ? 'Logowanie...' : 'Zaloguj się do panelu'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Nie masz jeszcze konta?{' '}
          <Link
            to="/rejestracja"
            className="font-bold text-amber-600 hover:underline"
          >
            Załóż konto
          </Link>
        </p>
      </div>
    </div>
  );
}