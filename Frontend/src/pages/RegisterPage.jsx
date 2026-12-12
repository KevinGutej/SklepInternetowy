import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  CheckCircle2,
  Check,
  X,
  AlertCircle,
} from 'lucide-react';
import { validateRegisterForm } from '../validation/authValidation';

const API_URL = 'http://localhost:5000/api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    companyName: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isCreated, setIsCreated] = useState(false);

  const allErrors = validateRegisterForm(formData);

  const getFieldError = (fieldName) => {
    if (!submitted && !touched[fieldName]) return '';
    return allErrors[fieldName] || '';
  };

  const isFieldValid = (fieldName) => {
    if (!submitted && !touched[fieldName]) return false;
    return !allErrors[fieldName] && formData[fieldName].trim().length > 0;
  };

  const getInputClasses = (fieldName) => {
    const error = getFieldError(fieldName);
    const valid = isFieldValid(fieldName);

    if (error) {
      return 'w-full rounded-xl border border-rose-400 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 ring-2 ring-rose-500/15 transition focus:border-rose-500 focus:outline-none';
    }
    if (valid) {
      return 'w-full rounded-xl border border-emerald-400 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 ring-2 ring-emerald-500/10 transition focus:border-emerald-500 focus:outline-none';
    }
    return 'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition focus:border-amber-400 focus:bg-white focus:outline-none';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const passChecks = {
    length: formData.password.length >= 7 && formData.password.length <= 64,
    uppercase: /[A-ZĄĆĘŁŃÓŚŹŻ]/.test(formData.password),
    special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]/.test(formData.password),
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
      const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();

      if (!res.ok) {
        setServerError(data.message || 'Nie udało się założyć konta.');
      } else {
        setIsCreated(true);
      }
    } catch {
      setServerError('Brak połączenia z serwerem backendu.');
    } finally {
      setLoading(false);
    }
  };

  if (isCreated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">
            Konto zostało utworzone!
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Przejdź do loginu i zaloguj się utworzonymi danymi.
          </p>
          <button
            type="button"
            onClick={() =>
              navigate('/logowanie', {
                state: { registeredEmail: formData.email },
              })
            }
            className="mt-6 w-full rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-500"
          >
            Przejdź do loginu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-6">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-xs">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">Załóż konto B2B</h1>
            <p className="text-xs text-slate-500">
              Hurtownia Elektryczna VOLTIX PRO
            </p>
          </div>
        </div>

        {serverError && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-3.5">
          {/* 1. Nazwa firmy */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Nazwa firmy / hurtowni
            </label>
            <input
              type="text"
              name="companyName"
              maxLength={80}
              autoComplete="off"
              value={formData.companyName}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="np. Kevin Hurtownia Elektryczna"
              className={getInputClasses('companyName')}
            />
            {getFieldError('companyName') && (
              <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-rose-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{getFieldError('companyName')}</span>
              </p>
            )}
          </div>

          {/* 2. Imię i Nazwisko */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Imię
              </label>
              <input
                type="text"
                name="firstName"
                maxLength={40}
                autoComplete="off"
                value={formData.firstName}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Kevin"
                className={getInputClasses('firstName')}
              />
              {getFieldError('firstName') && (
                <p className="mt-1 flex items-start gap-1 text-[11px] font-medium text-rose-600">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{getFieldError('firstName')}</span>
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nazwisko
              </label>
              <input
                type="text"
                name="lastName"
                maxLength={50}
                autoComplete="off"
                value={formData.lastName}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Kowalski"
                className={getInputClasses('lastName')}
              />
              {getFieldError('lastName') && (
                <p className="mt-1 flex items-start gap-1 text-[11px] font-medium text-rose-600">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{getFieldError('lastName')}</span>
                </p>
              )}
            </div>
          </div>

          {/* 3. Adres e-mail */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Adres e-mail
            </label>
            <input
              type="text"
              name="email"
              maxLength={100}
              autoComplete="off"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="biuro@firma.pl"
              className={getInputClasses('email')}
            />
            {getFieldError('email') && (
              <p className="mt-1 flex items-start gap-1 text-[11px] font-medium text-rose-600">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{getFieldError('email')}</span>
              </p>
            )}
          </div>

          {/* 4. Hasło */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Hasło
            </label>
            <input
              type="password"
              name="password"
              maxLength={64}
              autoComplete="new-password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Min. 7 znaków, 1 wielka litera, 1 znak specjalny"
              className={getInputClasses('password')}
            />

            <ul className="mt-2 space-y-1 text-[11px]">
              <li
                className={`flex items-center gap-1.5 ${
                  passChecks.length
                    ? 'font-medium text-emerald-600'
                    : getFieldError('password')
                      ? 'text-rose-600'
                      : 'text-slate-500'
                }`}
              >
                {passChecks.length ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <X className="h-3.5 w-3.5" />
                )}
                Minimum 7 znaków (maks. 64)
              </li>
              <li
                className={`flex items-center gap-1.5 ${
                  passChecks.uppercase
                    ? 'font-medium text-emerald-600'
                    : getFieldError('password')
                      ? 'text-rose-600'
                      : 'text-slate-500'
                }`}
              >
                {passChecks.uppercase ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <X className="h-3.5 w-3.5" />
                )}
                Co najmniej 1 wielka litera
              </li>
              <li
                className={`flex items-center gap-1.5 ${
                  passChecks.special
                    ? 'font-medium text-emerald-600'
                    : getFieldError('password')
                      ? 'text-rose-600'
                      : 'text-slate-500'
                }`}
              >
                {passChecks.special ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <X className="h-3.5 w-3.5" />
                )}
                Co najmniej 1 znak specjalny (np. ! @ # $ % & *)
              </li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-500 disabled:opacity-60"
          >
            {loading ? 'Tworzenie konta...' : 'Zarejestruj firmę'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Masz już konto?{' '}
          <Link
            to="/logowanie"
            className="font-bold text-amber-600 hover:underline"
          >
            Zaloguj się
          </Link>
        </p>
      </div>
    </div>
  );
}