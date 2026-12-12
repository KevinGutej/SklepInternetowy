import { useState } from 'react';

// Domyślny użytkownik na start (gdy dorobimy logowanie/rejestrację,
// będzie tutaj null dopóki użytkownik się nie zaloguje)
const INITIAL_USER = {
  companyName: 'Kevin Hurtownia Elektr...',
  firstName: 'Kevin',
  lastName: 'Kowalski',
  email: 'biuro@kevinhurtownia.pl',
};

export function useAuthStore() {
  const [user, setUser] = useState(INITIAL_USER);

  // Gotowe funkcje do podpięcia pod LoginForm i RegisterForm w przyszłości
  const login = (userData) => setUser(userData);
  const logout = () => setUser(null);

  return {
    user,
    isAuthenticated: Boolean(user),
    login,
    logout,
  };
}