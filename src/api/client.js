import { API_BASE_URL, TIMEOUT_MS } from '../config';
import { clearSession, getSession } from '../storage/session';

export class ApiError extends Error {
  constructor(message, type = 'api', status = 0, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.type = type;
    this.status = status;
    this.errors = errors;
  }
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function buildQuery(params = {}) {
  const parts = [];
  Object.keys(params).forEach((key) => {
    const value = params[key];
    if (value !== undefined && value !== null && value !== '') {
      parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
    }
  });
  return parts.length ? `?${parts.join('&')}` : '';
}

export async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  if (auth) {
    const session = await getSession();
    if (session && session.token) {
      headers['X-Auth-Token'] = session.token;
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  let text;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    text = await response.text();
  } catch (error) {
    throw new ApiError('Tidak dapat terhubung ke server', 'network');
  } finally {
    clearTimeout(timer);
  }

  let payload;
  try {
    payload = JSON.parse(text);
  } catch (error) {
    throw new ApiError('Respons server tidak valid', 'invalid');
  }

  if (!payload || typeof payload !== 'object' || typeof payload.status !== 'string') {
    throw new ApiError('Respons server tidak valid', 'invalid');
  }

  if (response.status === 401 && auth) {
    await clearSession();
    if (unauthorizedHandler) {
      unauthorizedHandler();
    }
  }

  if (!response.ok || payload.status !== 'success') {
    throw new ApiError(
      payload.message || 'Terjadi kesalahan pada server. Coba lagi nanti.',
      response.status === 401 && auth ? 'unauthorized' : 'api',
      response.status,
      payload.errors || null
    );
  }

  return payload;
}
