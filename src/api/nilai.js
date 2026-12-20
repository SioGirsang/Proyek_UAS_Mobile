import { buildQuery, request } from './client';

export function getNilaiList(pengajuanId) {
  return request(`/nilai.php${buildQuery({ pengajuan_id: pengajuanId })}`);
}

export function updateNilai(id, nilaiHuruf) {
  return request('/nilai.php', {
    method: 'PUT',
    body: { id, nilai_huruf: nilaiHuruf },
  });
}
