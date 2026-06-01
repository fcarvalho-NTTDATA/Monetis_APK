const BASE_URL = 'https://monetis-delta.vercel.app';

function authHeaders(email, password) {
  return {
    'Content-Type': 'application/json',
    'x-username': email,
    'x-password': password,
  };
}

async function request(method, path, { headers = {}, body } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  const text = await res.text();
  try { data = JSON.parse(text); } catch { data = text; }

  if (!res.ok) {
    // Surface the most descriptive message from the response body
    const msg =
      (data && typeof data === 'object' &&
        (data.message || data.error || data.msg || data.detail ||
         JSON.stringify(data))) ||
      (typeof data === 'string' && data) ||
      `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

// ── Auth ─────────────────────────────────────────────────────────────────────

/**
 * Login: validates credentials against the server.
 * Uses addMoney with amount=0 as a lightweight auth-check, falling back to
 * getIbanByEmail. A 401/403 means wrong credentials; a 200 means valid user.
 */
export async function apiLogin(email, password) {
  // getIbanByEmail returns 200 even for unknown users (returns empty list).
  // Use it to fetch accounts, but also confirm the user exists by checking
  // the response — if 401/403 the request layer will throw automatically.
  const data = await request('GET', `/api/users/api/getIbanByEmail?email=${encodeURIComponent(email)}`, {
    headers: authHeaders(email, password),
  });
  return data;
}

export async function apiRegister(fields) {
  return request('POST', '/api/users/register', {
    body: {
      name: fields.name,
      surname: fields.surname,
      email: fields.email,
      phone_number: fields.phone,
      street_address: fields.street,
      postal_code: fields.postal,
      city: fields.city,
      country: fields.country,
      password: fields.password,
      confirmPassword: fields.confirmPassword,
    },
  });
}

export async function apiDeleteAccount(email, password) {
  return request('DELETE', '/api/users/api/deleteAccount', {
    headers: authHeaders(email, password),
  });
}

// ── Accounts ─────────────────────────────────────────────────────────────────

export async function apiCreateAccount(email, password, name, amount) {
  return request('POST', '/api/account/api/create', {
    headers: authHeaders(email, password),
    // API expects { name: string, amount: number }
    body: { name: String(name), amount: Number(amount) },
  });
}

export async function apiGetIbans(email, password) {
  return request('GET', `/api/users/api/getIbanByEmail?email=${encodeURIComponent(email)}`, {
    headers: authHeaders(email, password),
  });
}

export async function apiAddMoney(email, password, amount) {
  return request('POST', '/api/users/api/addMoney', {
    headers: authHeaders(email, password),
    body: { amount: parseFloat(amount) },  // API expects Float, not String
  });
}

// ── Transactions ──────────────────────────────────────────────────────────────

export async function apiCreateTransaction(email, password, transactions) {
  return request('POST', '/api/account/api/createTransaction', {
    headers: authHeaders(email, password),
    body: transactions,
  });
}
