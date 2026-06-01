/**
 * MONETIS API client
 *
 * Auth: JWT stored in token variable, sent as Cookie header on every request.
 * Login returns { token, userName } in the JSON body (cookies are httpOnly so
 * we can't read them in React Native — we manually forward the token).
 */

const BASE_URL = 'https://monetis-delta.vercel.app';

// ── helpers ──────────────────────────────────────────────────────────────────

function cookieHeader(token) {
  return token ? { Cookie: `token=${token}` } : {};
}

async function request(method, path, { token, body } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...cookieHeader(token),
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  const text = await res.text();
  try { data = JSON.parse(text); } catch { data = text; }

  if (!res.ok) {
    const errors = data?.errors;
    const msg =
      (Array.isArray(errors) && errors.join(', ')) ||
      data?.error || data?.message ||
      (typeof data === 'string' && data) ||
      `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

// ── Auth ─────────────────────────────────────────────────────────────────────

/**
 * POST /api/auth/login
 * Returns { token: string, userName: string }
 */
export async function apiLogin(email, password) {
  return request('POST', '/api/auth/login', { body: { email, password } });
}

/**
 * POST /api/users/register
 */
export async function apiRegister(fields) {
  return request('POST', '/api/users/register', {
    body: {
      name:           fields.name,
      surname:        fields.surname,
      email:          fields.email,
      phone_number:   fields.phone,
      street_address: fields.street,
      postal_code:    fields.postal,
      city:           fields.city,
      country:        fields.country,
      password:       fields.password,
      confirmPassword: fields.confirmPassword,
    },
  });
}

// ── User data ─────────────────────────────────────────────────────────────────

/**
 * GET /api/users/data
 * Returns { accounts, history, historyCategoryAmountCount, accountHolder }
 * accounts: [{ id, name, type, iban, amount, created_at, updated_at }]
 */
export async function apiGetUserData(token) {
  return request('GET', '/api/users/data', { token });
}

/**
 * GET /api/users/userData
 * Returns { user: { id, name, surname, email, phone_number, ... } }
 */
export async function apiGetUserProfile(token) {
  return request('GET', '/api/users/userData', { token });
}

/**
 * GET /api/users/transactions?page=1&type=All&category=All
 * Returns { history: [...], total: number }
 */
export async function apiGetTransactions(token, page = 1, type = 'All', category = 'All') {
  return request('GET', `/api/users/transactions?page=${page}&type=${type}&category=${category}`, { token });
}

// ── Accounts ──────────────────────────────────────────────────────────────────

/**
 * POST /api/account/create
 * body: { formData: { name, amount } }
 * Deducts from checking account. Amount must be multiple of 10, min 10.
 */
export async function apiCreateAccount(token, name, amount) {
  return request('POST', '/api/account/create', {
    token,
    body: { formData: { name: String(name), amount: Number(amount) } },
  });
}

/**
 * POST /api/account/edit
 * body: { newName, account_id }
 */
export async function apiEditAccount(token, accountId, newName) {
  return request('POST', '/api/account/edit', {
    token,
    body: { newName, account_id: accountId },
  });
}

// ── Transfers / Payments ──────────────────────────────────────────────────────

/**
 * POST /api/account/transfer — external IBAN transfer
 * body: { account_id, iban, amount }
 */
export async function apiTransfer(token, accountId, iban, amount) {
  return request('POST', '/api/account/transfer', {
    token,
    body: { account_id: accountId, iban: String(iban).replaceAll(' ', ''), amount: Number(amount) },
  });
}

/**
 * POST /api/account/topup — move between own accounts
 * body: { account_id (dest), amount, sourceAccount (src id) }
 */
export async function apiTopup(token, destAccountId, amount, sourceAccountId) {
  return request('POST', '/api/account/topup', {
    token,
    body: { account_id: destAccountId, amount: Number(amount), sourceAccount: sourceAccountId },
  });
}

/**
 * POST /api/account/withdraw — withdraw to checking
 * body: { account_id, amount }
 */
export async function apiWithdraw(token, accountId, amount) {
  return request('POST', '/api/account/withdraw', {
    token,
    body: { account_id: accountId, amount: Number(amount) },
  });
}

/**
 * POST /api/account/payment
 * body: { account_id, category, entity, reference, amount }
 */
export async function apiPayment(token, accountId, { category, entity, reference, amount }) {
  return request('POST', '/api/account/payment', {
    token,
    body: {
      account_id: accountId,
      category: String(category),
      entity:    String(entity),
      reference: String(reference),
      amount:    Number(amount),
    },
  });
}

// ── Settings ──────────────────────────────────────────────────────────────────

/**
 * POST /api/users/updateSettings
 */
export async function apiUpdateSettings(token, fields) {
  return request('POST', '/api/users/updateSettings', {
    token,
    body: {
      name:           fields.name,
      surname:        fields.surname,
      email:          fields.email,
      phone_number:   fields.phone,
      street_address: fields.street,
      postal_code:    fields.postal,
      city:           fields.city,
      country:        fields.country,
      confirmPassword: fields.confirmPassword,
    },
  });
}

/**
 * POST /api/users/updatePassword
 */
export async function apiUpdatePassword(token, oldPassword, newPassword, confirmNewPassword) {
  return request('POST', '/api/users/updatePassword', {
    token,
    body: { oldPassword, newPassword, confirmNewPassword },
  });
}

/**
 * DELETE /api/users/deleteAccount
 */
export async function apiDeleteAccount(token) {
  return request('DELETE', '/api/users/deleteAccount', { token });
}
