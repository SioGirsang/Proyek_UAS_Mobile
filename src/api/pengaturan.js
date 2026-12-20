import { request } from './client';

export function getPengaturan() {
  return request('/pengaturan.php');
}

export function updatePengaturan(payload) {
  return request('/pengaturan.php', { method: 'PUT', body: payload });
}
