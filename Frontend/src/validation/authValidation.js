// Wzorce blokujące tagi HTML (XSS) oraz próby SQL / NoSQL Injection
const HTML_TAG_REGEX = /[<>]/;
const INJECTION_REGEX =
  /(\$where|\$ne|\$gt|\$lt|\$in|\$regex|\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|EXEC)\b|--|\/\*|\*\/|;)/i;

export function hasSecurityThreat(value) {
  if (typeof value !== 'string') return true;
  return HTML_TAG_REGEX.test(value) || INJECTION_REGEX.test(value);
}

export function validateEmail(rawEmail) {
  const email = String(rawEmail || '').trim().toLowerCase();

  if (email.length < 6 || email.length > 100) {
    return 'Adres e-mail musi mieć od 6 do 100 znaków.';
  }

  if (hasSecurityThreat(email)) {
    return 'Adres e-mail zawiera niedozwolone znaki lub tagi.';
  }

  // Podstawowy format nazwa@domena.pl
  const emailStructure = /^[a-z0-9._-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  if (!emailStructure.test(email)) {
    return 'Podaj poprawny adres e-mail (musi zawierać @ i poprawną domenę, np. .pl).';
  }

  const [localPart] = email.split('@');

  // 1. Blokada samych cyfr przed @ (np. 111111@gmail.com)
  if (/^\d+$/.test(localPart)) {
    return 'Część przed @ nie może składać się z samych cyfr.';
  }

  // 2. Musi zawierać przynajmniej 3 litery przed @
  const lettersCount = (localPart.match(/[a-z]/g) || []).length;
  if (lettersCount < 3) {
    return 'Adres e-mail musi zawierać co najmniej 3 litery przed znakiem @.';
  }

  // 3. Blokada powtarzania w kółko tego samego znaku (np. aaaaa@... lub 11111...)
  if (/(.)\1{4,}/.test(localPart)) {
    return 'Adres e-mail zawiera zbyt wiele powtarzających się identycznych znaków.';
  }

  return '';
}

export function validatePassword(rawPassword) {
  const password = String(rawPassword || '');

  if (password.length < 7 || password.length > 64) {
    return 'Hasło musi mieć od 7 do 64 znaków.';
  }

  if (hasSecurityThreat(password)) {
    return 'Hasło nie może zawierać tagów < > ani niedozwolonych sekwencji.';
  }

  if (!/[A-ZĄĆĘŁŃÓŚŹŻ]/.test(password)) {
    return 'Hasło musi zawierać co najmniej 1 wielką literę.';
  }

  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]/.test(password)) {
    return 'Hasło musi zawierać co najmniej 1 znak specjalny (np. ! @ # $ % & *).';
  }

  return '';
}

export function validateRegisterForm({
  companyName,
  firstName,
  lastName,
  email,
  password,
}) {
  const errors = {};

  const cleanCompany = String(companyName || '').trim();
  if (cleanCompany.length < 2 || cleanCompany.length > 80) {
    errors.companyName = 'Nazwa firmy musi mieć od 2 do 80 znaków.';
  } else if (hasSecurityThreat(cleanCompany)) {
    errors.companyName = 'Nazwa firmy zawiera niedozwolone tagi lub znaki.';
  }

  const cleanFirst = String(firstName || '').trim();
  if (cleanFirst.length < 2 || cleanFirst.length > 40) {
    errors.firstName = 'Imię musi mieć od 2 do 40 znaków.';
  } else if (
    hasSecurityThreat(cleanFirst) ||
    !/^[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ\s-]+$/.test(cleanFirst)
  ) {
    errors.firstName = 'Imię może zawierać wyłącznie litery (bez tagów i cyfr).';
  }

  const cleanLast = String(lastName || '').trim();
  if (cleanLast.length < 2 || cleanLast.length > 50) {
    errors.lastName = 'Nazwisko musi mieć od 2 do 50 znaków.';
  } else if (
    hasSecurityThreat(cleanLast) ||
    !/^[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ\s-]+$/.test(cleanLast)
  ) {
    errors.lastName =
      'Nazwisko może zawierać wyłącznie litery (bez tagów i cyfr).';
  }

  const emailError = validateEmail(email);
  if (emailError) {
    errors.email = emailError;
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    errors.password = passwordError;
  }

  return errors;
}

export function validateLoginForm({ email, password }) {
  const errors = {};

  const cleanEmail = String(email || '').trim();
  if (cleanEmail.length < 6 || cleanEmail.length > 100) {
    errors.email = 'Podaj poprawny adres e-mail (6–100 znaków).';
  } else if (hasSecurityThreat(cleanEmail) || !cleanEmail.includes('@')) {
    errors.email = 'Nieprawidłowy lub niedozwolony format adresu e-mail.';
  }

  const cleanPassword = String(password || '');
  if (cleanPassword.length < 7 || cleanPassword.length > 64) {
    errors.password = 'Hasło musi mieć od 7 do 64 znaków.';
  } else if (hasSecurityThreat(cleanPassword)) {
    errors.password = 'Hasło zawiera niedozwolone znaki.';
  }

  return errors;
}