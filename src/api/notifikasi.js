import { buildQuery, request } from './client';

export function getNotifikasiList() {
  return request('/notifikasi.php');
}

export function markNotifikasiRead(id) {
  return request('/notifikasi.php', { method: 'PUT', body: id ? { id } : {} });
}
