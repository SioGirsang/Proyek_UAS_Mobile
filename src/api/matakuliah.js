import { buildQuery, request } from './client';

export function getMatakuliahList({ q } = {}) {
  return request(`/matakuliah.php${buildQuery({ q })}`);
}

export function getMatakuliahDetail(id) {
  return request(`/matakuliah.php${buildQuery({ id })}`);
}

export function createMatakuliah(payload) {
  return request('/matakuliah.php', { method: 'POST', body: payload });
}

export function updateMatakuliah(id, payload) {
  return request(`/matakuliah.php${buildQuery({ id })}`, { method: 'PUT', body: payload });
}

export function deleteMatakuliah(id) {
  return request(`/matakuliah.php${buildQuery({ id })}`, { method: 'DELETE' });
}
