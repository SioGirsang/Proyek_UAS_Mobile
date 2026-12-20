import { request } from './client';

export function getPeriodeList() {
  return request('/periode.php');
}

export function setActivePeriode(payload) {
  return request('/periode.php', { method: 'POST', body: payload });
}

export function setKrsDibuka(id, krsDibuka) {
  return request('/periode.php', {
    method: 'PUT',
    body: { id, krs_dibuka: krsDibuka },
  });
}
