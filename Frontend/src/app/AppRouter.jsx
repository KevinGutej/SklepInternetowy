import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import DashboardPage from '../pages/DashboardPage';
import CatalogPage from '../pages/CatalogPage';
import ProductDetailsPage from '../pages/ProductDetailsPage';
import QuickOrderPage from '../pages/QuickOrderPage';
import CalculatorPage from '../pages/CalculatorPage';
import EstimatesPage from '../pages/EstimatesPage';
import CartPage from '../pages/CartPage';
import B2BAccountPage from '../pages/B2BAccountPage';
import SettingsPage from '../pages/SettingsPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/katalog" element={<CatalogPage />} />
          <Route path="/produkt/:id" element={<ProductDetailsPage />} />
          <Route path="/szybkie-sku" element={<QuickOrderPage />} />
          <Route path="/kalkulator" element={<CalculatorPage />} />
          <Route path="/kosztorysy" element={<EstimatesPage />} />
          <Route path="/koszyk" element={<CartPage />} />
          <Route path="/strefa-b2b" element={<B2BAccountPage />} />
          <Route path="/ustawienia" element={<SettingsPage />} />
        </Route>

        <Route path="/logowanie" element={<LoginPage />} />
        <Route path="/rejestracja" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </BrowserRouter>
  );
}