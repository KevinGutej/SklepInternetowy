import dns from 'node:dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);

import crypto from 'node:crypto';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { Product } from './models/Product.js';
import { Offer } from './models/Offer.js';
import { User } from './models/User.js';

dotenv.config();

// Ochrona przed NoSQL Injection w zapytaniach Mongoose
mongoose.set('sanitizeFilter', true);

const app = express();
app.use(cors());
app.use(express.json({ limit: '20kb' }));

const hashPassword = (password) =>
  crypto.createHash('sha256').update(password).digest('hex');

const HTML_TAG_REGEX = /[<>]/;
const INJECTION_REGEX =
  /(\$where|\$ne|\$gt|\$lt|\$in|\$regex|\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|EXEC)\b|--|\/\*|\*\/|;)/i;

function isUnsafeInput(val) {
  return typeof val !== 'string' || HTML_TAG_REGEX.test(val) || INJECTION_REGEX.test(val);
}

function validateServerEmail(rawEmail) {
  if (typeof rawEmail !== 'string') return 'Nieprawidłowy format danych.';
  const email = rawEmail.trim().toLowerCase();

  if (email.length < 6 || email.length > 100) {
    return 'Adres e-mail musi mieć od 6 do 100 znaków.';
  }
  if (isUnsafeInput(email)) {
    return 'Wykryto niedozwolone znaki lub tagi w adresie e-mail.';
  }
  if (!/^[a-z0-9._-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) {
    return 'Niepoprawny adres e-mail (wymagany znak @ i poprawna domena).';
  }

  const [localPart] = email.split('@');
  if (/^\d+$/.test(localPart)) {
    return 'Adres e-mail nie może składać się z samych cyfr przed @.';
  }
  if ((localPart.match(/[a-z]/g) || []).length < 3) {
    return 'Adres e-mail musi zawierać co najmniej 3 litery przed @.';
  }
  if (/(.)\1{4,}/.test(localPart)) {
    return 'Adres e-mail zawiera zbyt wiele powtarzających się znaków.';
  }

  return '';
}

function validateServerPassword(password) {
  if (typeof password !== 'string') return 'Nieprawidłowy format hasła.';
  if (password.length < 7 || password.length > 64) {
    return 'Hasło musi mieć od 7 do 64 znaków.';
  }
  if (isUnsafeInput(password)) {
    return 'Hasło zawiera niedozwolone tagi lub znaki.';
  }
  if (!/[A-ZĄĆĘŁŃÓŚŹŻ]/.test(password)) {
    return 'Hasło musi zawierać co najmniej 1 wielką literę.';
  }
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]/.test(password)) {
    return 'Hasło musi zawierać co najmniej 1 znak specjalny.';
  }
  return '';
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('Połączono z MongoDB'))
  .catch((err) => console.error('Błąd połączenia z MongoDB:', err.message));

// 1. Status bazy dla lampki "Magazyn Główny"
app.get('/api/health', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.status(isConnected ? 200 : 503).json({ connected: isConnected });
});

// 2. Pobieranie produktów dla wyszukiwarki i strony głównej
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find().sort({ category: 1, name: 1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Błąd pobierania produktów', error: error.message });
  }
});

// 3. Zasilenie bazy 36 produktami (po 6 sztuk w każdej z 6 kategorii)
app.post('/api/products/seed', async (req, res) => {
  try {
    await Product.deleteMany({});
    const sampleProducts = [
      // === 1. APARATURA MODUŁOWA (6 szt.) ===
      { name: 'Bezpiecznik nadprądowy Schneider B16 1P', sku: 'SCH-B16-1P', category: 'Aparatura modułowa', priceNetto: 14.9, stock: 120 },
      { name: 'Bezpiecznik różnicowoprądowy Hager 40A 30mA 4P', sku: 'HAG-40A-30MA', category: 'Aparatura modułowa', priceNetto: 129.0, stock: 45 },
      { name: 'Wyłącznik nadprądowy Eaton C20 3P', sku: 'EAT-C20-3P', category: 'Aparatura modułowa', priceNetto: 54.5, stock: 68 },
      { name: 'Ogranicznik przepięć DEHNguard T1+T2 4P', sku: 'DHN-T1T2-4P', category: 'Aparatura modułowa', priceNetto: 489.0, stock: 19 },
      { name: 'Rozłącznik izolacyjny Legrand FR 303 63A 3P', sku: 'LEG-FR303-63', category: 'Aparatura modułowa', priceNetto: 62.0, stock: 52 },
      { name: 'Stycznik modułowy ABB ESB25-40N 25A 230V', sku: 'ABB-ESB25-40', category: 'Aparatura modułowa', priceNetto: 112.0, stock: 34 },

      // === 2. KABLE I PRZEWODY (6 szt.) ===
      { name: 'Przewód instalacyjny YDYp 3x2.5mm² 450/750V (100m)', sku: 'NKT-YDYP-3X25', category: 'Kable i przewody', priceNetto: 389.0, stock: 64 },
      { name: 'Przewód instalacyjny YDYp 3x1.5mm² 450/750V (100m)', sku: 'NKT-YDYP-3X15', category: 'Kable i przewody', priceNetto: 249.0, stock: 90 },
      { name: 'Przewód okrągły YDY 5x4mm² 450/750V (100m)', sku: 'TFK-YDY-5X4', category: 'Kable i przewody', priceNetto: 980.0, stock: 22 },
      { name: 'Kabel ziemny YKY 4x10mm² 0.6/1kV (50m)', sku: 'TFK-YKY-4X10', category: 'Kable i przewody', priceNetto: 1140.0, stock: 14 },
      { name: 'Przewód linka LGY 1x6mm² żółto-zielony (100m)', sku: 'ELP-LGY-1X6', category: 'Kable i przewody', priceNetto: 279.0, stock: 47 },
      { name: 'Przewód warsztatowy OWY 3x2.5mm² gumowy (50m)', sku: 'NKT-OWY-3X25', category: 'Kable i przewody', priceNetto: 315.0, stock: 31 },

      // === 3. ROZDZIELNICE (6 szt.) ===
      { name: 'Rozdzielnica podtynkowa Legrand 2x12 IP40', sku: 'LEG-2X12-IP40', category: 'Rozdzielnice', priceNetto: 118.5, stock: 30 },
      { name: 'Rozdzielnica natynkowa Hager Volta 3x12 IP30', sku: 'HAG-VA36CN', category: 'Rozdzielnice', priceNetto: 194.0, stock: 25 },
      { name: 'Obudowa hermetyczna Elektro-Plast 4x18 IP65', sku: 'ELP-IP65-72M', category: 'Rozdzielnice', priceNetto: 342.0, stock: 12 },
      { name: 'Rozdzielnica budowlana RB-32A/5P z gniazdami IP44', sku: 'PAW-RB32-5P', category: 'Rozdzielnice', priceNetto: 265.0, stock: 18 },
      { name: 'Szafa sterownicza metalowa Sabaj 600x400x200 IP66', sku: 'SAB-604020', category: 'Rozdzielnice', priceNetto: 419.0, stock: 9 },
      { name: 'Rozdzielnica multimedialna podtynkowa Hager 4-rzędowa', sku: 'HAG-VU48NWB', category: 'Rozdzielnice', priceNetto: 289.0, stock: 21 },

      // === 4. OSPRZĘT ELEKTROINSTALACYJNY (6 szt.) ===
      { name: 'Gniazdo pojedyncze z uziemieniem Kontakt-Simon 54', sku: 'SIM54-GZ1Z', category: 'Osprzęt elektroinstalacyjny', priceNetto: 18.5, stock: 180 },
      { name: 'Łącznik jednobiegunowy podtynkowy Schneider Asfora', sku: 'SCH-EPH01001', category: 'Osprzęt elektroinstalacyjny', priceNetto: 15.9, stock: 150 },
      { name: 'Gniazdo podwójne hermetyczne IP44 natynkowe', sku: 'OSP-G2Z-IP44', category: 'Osprzęt elektroinstalacyjny', priceNetto: 24.9, stock: 95 },
      { name: 'Ramka potrójna pozioma Berker B.Kwadrat biała', sku: 'BER-10136989', category: 'Osprzęt elektroinstalacyjny', priceNetto: 21.0, stock: 110 },
      { name: 'Gniazdo siłowe przenośne PCE 32A 5P 400V IP44', sku: 'PCE-225-6', category: 'Osprzęt elektroinstalacyjny', priceNetto: 34.5, stock: 74 },
      { name: 'Puszka podtynkowa głęboka fi60 z wkrętami (10 szt.)', sku: 'SIM-PP60G-10', category: 'Osprzęt elektroinstalacyjny', priceNetto: 12.4, stock: 240 },

      // === 5. NARZĘDZIA (6 szt.) ===
      { name: 'Bruzdownica elektryczna Bosch GNF 35 CA 1400W', sku: 'BSH-GNF35', category: 'Narzędzia', priceNetto: 1849.0, stock: 8 },
      { name: 'Szczypce do ściągania izolacji Knipex 12 40 200', sku: 'KNP-1240200', category: 'Narzędzia', priceNetto: 329.0, stock: 24 },
      { name: 'Zestaw wkrętaków izolowanych Wera VDE 1000V (7 szt.)', sku: 'WER-05006145', category: 'Narzędzia', priceNetto: 179.0, stock: 38 },
      { name: 'Miernik cęgowy True-RMS UNI-T UT210E', sku: 'UNT-UT210E', category: 'Narzędzia', priceNetto: 215.0, stock: 29 },
      { name: 'Praska do tulejek kablowych Haupa 0.5-16mm²', sku: 'HAU-210763', category: 'Narzędzia', priceNetto: 164.0, stock: 19 },
      { name: 'Tester napięcia dwubiegunowy Benning Duspol Digital', sku: 'BEN-050263', category: 'Narzędzia', priceNetto: 398.0, stock: 15 },

      // === 6. ZASILANIE (6 szt.) ===
      { name: 'Bateria alkaliczna przemysłowa Varta Industrial 9V', sku: 'VAT-IND-9V', category: 'Zasilanie', priceNetto: 11.5, stock: 200 },
      { name: 'Zasilacz na szynę DIN Mean Well HDR-60-24 24V 2.5A', sku: 'MW-HDR60-24', category: 'Zasilanie', priceNetto: 79.0, stock: 55 },
      { name: 'Zasilacz impulsowy DIN Mean Well MDR-100-12 12V 7.5A', sku: 'MW-MDR100-12', category: 'Zasilanie', priceNetto: 114.0, stock: 33 },
      { name: 'Zasilacz awaryjny UPS APC Back-UPS 950VA AVR', sku: 'APC-BX950MI', category: 'Zasilanie', priceNetto: 529.0, stock: 14 },
      { name: 'Akumulator żelowy bezobsługowy AGM 12V 18Ah', sku: 'ALM-AGM-1218', category: 'Zasilanie', priceNetto: 139.0, stock: 27 },
      { name: 'Transformator dzwonkowy modułowy Zamel TRM-8 8V/12V', sku: 'ZAM-TRM-8', category: 'Zasilanie', priceNetto: 44.5, stock: 61 },
    ];
    const created = await Product.insertMany(sampleProducts);
    res.status(201).json({ message: 'Dodano 36 produktów do MongoDB', count: created.length });
  } catch (error) {
    res.status(500).json({ message: 'Błąd seedowania produktów', error: error.message });
  }
});

// 4. Pobieranie ofert/powiadomień z MongoDB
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

// 6. Rejestracja nowego konta B2B z pełną walidacją bezpieczeństwa
app.post('/api/auth/register', async (req, res) => {
  try {
    const { companyName, firstName, lastName, email, password } = req.body;

    if (
      isUnsafeInput(companyName) ||
      companyName.trim().length < 2 ||
      companyName.trim().length > 80
    ) {
      return res.status(400).json({ message: 'Nieprawidłowa nazwa firmy (2–80 znaków, bez tagów).' });
    }

    if (
      isUnsafeInput(firstName) ||
      !/^[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ\s-]{2,40}$/.test(firstName.trim())
    ) {
      return res.status(400).json({ message: 'Nieprawidłowe imię (2–40 liter, bez tagów i cyfr).' });
    }

    if (
      isUnsafeInput(lastName) ||
      !/^[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ\s-]{2,50}$/.test(lastName.trim())
    ) {
      return res.status(400).json({ message: 'Nieprawidłowe nazwisko (2–50 liter, bez tagów i cyfr).' });
    }

    const emailError = validateServerEmail(email);
    if (emailError) {
      return res.status(400).json({ message: emailError });
    }

    const passwordError = validateServerPassword(password);
    if (passwordError) {
      return res.status(400).json({ message: passwordError });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'Konto z tym adresem e-mail już istnieje.' });
    }

    const newUser = await User.create({
      companyName: companyName.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      password: hashPassword(password),
    });

    res.status(201).json({
      message: 'Konto zostało utworzone.',
      user: {
        id: newUser._id,
        companyName: newUser.companyName,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Błąd rejestracji konta', error: error.message });
  }
});

// 7. Logowanie użytkownika z ochroną przed injection
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      isUnsafeInput(email) ||
      isUnsafeInput(password)
    ) {
      return res.status(400).json({ message: 'Wykryto niedozwolone znaki lub format danych.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || user.password !== hashPassword(password)) {
      return res.status(401).json({ message: 'Nieprawidłowy e-mail lub hasło.' });
    }

    res.json({
      user: {
        id: user._id,
        companyName: user.companyName,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Błąd logowania', error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Serwer backend działa na http://localhost:${PORT}`));