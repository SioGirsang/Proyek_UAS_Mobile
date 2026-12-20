import { request } from './client';

export function login(payload) {
  return request('/auth/login.php', { method: 'POST', body: payload, auth: false });
}

export function logout() {
  return request('/auth/logout.php', { method: 'POST', auth: true });
}
