import dns from 'node:dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { Product } from './models/Product.js';
import { Offer } from './models/Offer.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('Połączono z MongoDB'))
  .catch((err) => console.error('Błąd połączenia z MongoDB:', err.message));

// 1. Status bazy dla lampki "Magazyn Główny"
app.get('/api/health', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.status(isConnected ? 200 : 503).json({ connected: isConnected });
});

// 2. Pobieranie produktów dla wyszukiwarki
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find().sort({ name: 1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Błąd pobierania produktów', error: error.message });
  }
});

// 3. Jednorazowe dodanie przykładowych produktów
app.post('/api/products/seed', async (req, res) => {
  try {
    await Product.deleteMany({});
    const sampleProducts = [
      { name: 'Bezpiecznik nadprądowy Schneider B16 1P', sku: 'SCH-B16-1P', category: 'Aparatura modułowa', priceNetto: 14.9, stock: 120 },
      { name: 'Bezpiecznik różnicowoprądowy Hager 40A 30mA', sku: 'HAG-40A-30MA', category: 'Aparatura modułowa', priceNetto: 129.0, stock: 45 },
      { name: 'Bruzdownica elektryczna Bosch GNF 35 CA', sku: 'BSH-GNF35', category: 'Narzędzia', priceNetto: 1849.0, stock: 8 },
      { name: 'Bateria alkaliczna przemysłowa 9V', sku: 'BAT-9V-PRO', category: 'Zasilanie', priceNetto: 11.5, stock: 200 },
      { name: 'Przewód instalacyjny YDYp 3x2.5mm² (100m)', sku: 'NKT-YDYP-3X25', category: 'Kable i przewody', priceNetto: 389.0, stock: 64 },
      { name: 'Przewód instalacyjny YDYp 3x1.5mm² (100m)', sku: 'NKT-YDYP-3X15', category: 'Kable i przewody', priceNetto: 249.0, stock: 90 },
      { name: 'Rozdzielnica podtynkowa Legrand 2x12 IP40', sku: 'LEG-2X12', category: 'Rozdzielnice', priceNetto: 118.5, stock: 30 },
    ];
    const created = await Product.insertMany(sampleProducts);
    res.status(201).json({ message: 'Dodano produkty do MongoDB', count: created.length });
  } catch (error) {
    res.status(500).json({ message: 'Błąd seedowania produktów', error: error.message });
  }
});

// 4. Pobieranie ofert/powiadomień z MongoDB (tylko te dodane ręcznie przez Ciebie)
app.get('/api/offers', async (req, res) => {
  try {
    const offers = await Offer.find().sort({ createdAt: -1 });
    res.json(offers);
  } catch (error) {
    res.status(500).json({ message: 'Błąd pobierania ofert', error: error.message });
  }
});

// 5. Oznaczenie wszystkich ofert jako przeczytane w bazie
app.patch('/api/offers/read-all', async (req, res) => {
  try {
    await Offer.updateMany({ unread: true }, { $set: { unread: false } });
    const updatedOffers = await Offer.find().sort({ createdAt: -1 });
    res.json(updatedOffers);
  } catch (error) {
    res.status(500).json({ message: 'Błąd aktualizacji ofert', error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Serwer backend działa na http://localhost:${PORT}`));