import { buildQuery, request } from './client';

export function getKrsList({ nim, semester, tahun_akademik } = {}) {
  return request(`/krs.php${buildQuery({ nim, semester, tahun_akademik })}`);
}

export function createKrs(payload) {
  return request('/krs.php', { method: 'POST', body: payload });
}

export function updateKrs(id, payload) {
  return request(`/krs.php${buildQuery({ id })}`, { method: 'PUT', body: payload });
}

export function deleteKrs(id) {
  return request(`/krs.php${buildQuery({ id })}`, { method: 'DELETE' });
}
