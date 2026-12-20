import { buildQuery, request } from './client';

export function getMahasiswaList({ q, program_studi } = {}) {
  return request(`/mahasiswa.php${buildQuery({ q, program_studi })}`);
}

export function getMahasiswaDetail(nim) {
  return request(`/mahasiswa.php${buildQuery({ nim })}`);
}

export function createMahasiswa(payload) {
  return request('/mahasiswa.php', { method: 'POST', body: payload });
}

export function updateMahasiswa(nim, payload) {
  return request(`/mahasiswa.php${buildQuery({ nim })}`, { method: 'PUT', body: payload });
}

export function deleteMahasiswa(nim) {
  return request(`/mahasiswa.php${buildQuery({ nim })}`, { method: 'DELETE' });
}
