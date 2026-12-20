import { buildQuery, request } from './client';

export function getKhs(nim) {
  return request(`/khs.php${buildQuery({ nim })}`);
}
