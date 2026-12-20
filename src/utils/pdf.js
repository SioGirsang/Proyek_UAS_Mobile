import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const UMI_LOGO = 'https://admin.methodist.ac.id/cdn/Image/LOGO/LOGO%20UMI.png';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function letterhead() {
  return `
    <table class="kop">
      <tr>
        <td class="kop-logo"><img src="${UMI_LOGO}" alt="Logo UMI" /></td>
        <td class="kop-text">
          <div class="univ">UNIVERSITAS METHODIST INDONESIA</div>
          <div class="alamat">Jl. Hang Tuah No. 8, Madras Hulu, Medan Polonia, Medan</div>
          <div class="alamat">Website: www.methodist.ac.id &nbsp;|&nbsp; Telp. +62 61 415-7882 &nbsp;|&nbsp; Email: info@methodist.ac.id</div>
        </td>
      </tr>
    </table>
    <div class="kop-line"></div>`;
}

// shortcut: barcode dekoratif dari NPM, ganti dengan encoder Code128/Code39 jika harus dapat dipindai.
function barcodeSvg(value) {
  const clean = String(value || '').toUpperCase();
  const bars = [];
  let x = 0;
  for (let i = 0; i < clean.length; i += 1) {
    const code = clean.charCodeAt(i);
    for (let bit = 0; bit < 8; bit += 1) {
      const width = (code >> (bit % 4)) & 1 ? 3 : 1;
      if (bit % 2 === 0) {
        bars.push(`<rect x="${x}" y="0" width="${width}" height="46" fill="#111" />`);
      }
      x += width + 1;
    }
    x += 2;
  }

  return `
    <div class="barcode">
      <svg width="${x}" height="46" viewBox="0 0 ${x} 46" xmlns="http://www.w3.org/2000/svg">${bars.join('')}</svg>
      <div class="barcode-text">${esc(value)}</div>
    </div>`;
}

function signatureBlock(settings) {
  return `
    <table class="ttd">
      <tr>
        <td>
          <div>Mengetahui,</div>
          <div>Dekan</div>
          <div class="ttd-space"></div>
          <div class="ttd-nama">${esc(settings.dekan_nama || 'Dekan')}</div>
          <div class="ttd-nip">${esc(settings.dekan_nip || 'NIP. -')}</div>
        </td>
        <td>
          <div>Medan, ${new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}</div>
          <div>Ketua Program Studi</div>
          <div class="ttd-space"></div>
          <div class="ttd-nama">${esc(settings.kaprodi_nama || 'Ketua Program Studi')}</div>
          <div class="ttd-nip">${esc(settings.kaprodi_nip || 'NIP. -')}</div>
        </td>
      </tr>
    </table>`;
}

function styles() {
  return `
    <style>
      @page { size: A4; margin: 12mm; }
      * { box-sizing: border-box; }
      body { font-family: Helvetica, Arial, sans-serif; color: #17202a; font-size: 11px; }
      .kop { width: 100%; border-collapse: collapse; }
      .kop-logo { width: 72px; vertical-align: middle; }
      .kop-logo img { width: 64px; height: 64px; object-fit: contain; }
      .kop-text { text-align: center; vertical-align: middle; }
      .univ { font-size: 18px; font-weight: bold; letter-spacing: .4px; }
      .alamat { font-size: 10px; margin-top: 2px; }
      .kop-line { border-top: 3px double #17202a; margin: 6px 0 14px; }
      h1 { text-align: center; font-size: 15px; margin: 0 0 12px; text-decoration: underline; }
      .identitas { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
      .identitas td { padding: 2px 4px; vertical-align: top; }
      .identitas .label { width: 110px; }
      .identitas .sep { width: 10px; }
      table.data { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
      table.data th, table.data td { border: 1px solid #444; padding: 4px 5px; }
      table.data th { background: #eef1f5; font-size: 10px; text-align: center; }
      table.data td.center { text-align: center; }
      table.data tfoot td { font-weight: bold; background: #f7f8fa; }
      .semester-title { font-weight: bold; margin: 12px 0 4px; font-size: 11px; }
      .small { font-size: 10px; color: #555; }
      .barcode { text-align: right; margin-top: 10px; }
      .barcode-text { font-size: 9px; letter-spacing: 2px; margin-top: 1px; }
      .ttd { width: 100%; margin-top: 12px; border-collapse: collapse; }
      .ttd td { width: 50%; text-align: center; vertical-align: top; font-size: 10px; }
      .ttd-space { height: 44px; }
      .ttd-nama { font-weight: bold; text-decoration: underline; }
      .ttd-nip { font-size: 9px; }
    </style>`;
}

function identitas(rows) {
  return `
    <table class="identitas">
      ${rows
        .map(
          ([label, value]) =>
            `<tr><td class="label">${esc(label)}</td><td class="sep">:</td><td>${esc(value)}</td></tr>`
        )
        .join('')}
    </table>`;
}

function totalRow(no, tahun, semester, sks, ip, ipk) {
  return `<tr>
    <td class="center">${no}</td>
    <td>${esc(tahun)}</td>
    <td class="center">${esc(semester)}</td>
    <td class="center">${sks}</td>
    <td class="center">${ip ?? '-'}</td>
    <td class="center">${ipk ?? '-'}</td>
  </tr>`;
}

export function buildKhsHtml({ profil, semesters, ipk, settings }) {
  const semesterRows = (semesters || [])
    .map((s, index) =>
      totalRow(index + 1, s.tahun_akademik, s.semester, s.total_sks, s.ip, s.ipk)
    )
    .join('');

  const detail = (semesters || [])
    .map(
      (s) => `
        <div class="semester-title">Semester ${esc(s.semester)} ${esc(s.tahun_akademik)} (Semester ke-${s.semester_ke})</div>
        <table class="data">
          <thead><tr><th style="width:32px">No</th><th style="width:70px">Kode MK</th><th>Mata Kuliah</th><th style="width:40px">SKS</th><th style="width:42px">HM</th><th style="width:42px">AM</th></tr></thead>
          <tbody>
            ${s.items
              .map(
                (item, i) => `<tr>
                  <td class="center">${i + 1}</td>
                  <td>${esc(item.kode_mk)}</td>
                  <td>${esc(item.nama_mk)}</td>
                  <td class="center">${item.sks}</td>
                  <td class="center">${esc(item.nilai_huruf || '-')}</td>
                  <td class="center">${item.nilai_angka ?? '-'}</td>
                </tr>`
              )
              .join('')}
          </tbody>
          <tfoot><tr><td colspan="3">Jumlah</td><td class="center">${s.total_sks}</td><td colspan="2" class="center">IP ${s.ip ?? '-'} / IPK ${s.ipk ?? '-'}</td></tr></tfoot>
        </table>`
    )
    .join('');

  return `<!DOCTYPE html><html><head><meta charset="utf-8" />${styles()}</head><body>
    ${letterhead()}
    <h1>KARTU HASIL STUDI (KHS)</h1>
    ${identitas([
      ['NPM / Nama', `${profil.nim} / ${profil.nama}`],
      ['Fakultas', profil.fakultas],
      ['Program Studi', `${profil.program_studi} (${profil.jenjang})`],
      ['Angkatan / Kelas', `${profil.angkatan} / ${profil.kelas}`],
      ['IPK', ipk ?? '-'],
    ])}
    <table class="data">
      <thead><tr><th style="width:32px">No</th><th>Tahun Akademik</th><th>Semester</th><th>SKS</th><th>IP</th><th>IPK</th></tr></thead>
      <tbody>${semesterRows || '<tr><td colspan="6" class="center">Belum ada nilai terverifikasi</td></tr>'}</tbody>
    </table>
    ${detail}
    ${barcodeSvg(profil.nim)}
    ${signatureBlock(settings || {})}
  </body></html>`;
}

export function buildKrsHtml({ profil, pengajuan, settings }) {
  const details = pengajuan?.details || [];
  const totalSks = details.reduce((sum, item) => sum + Number(item.sks || 0), 0);

  return `<!DOCTYPE html><html><head><meta charset="utf-8" />${styles()}</head><body>
    ${letterhead()}
    <h1>KARTU RENCANA STUDI (KRS)</h1>
    ${identitas([
      ['NPM / Nama', `${profil.nim} / ${profil.nama}`],
      ['Fakultas', profil.fakultas],
      ['Program Studi', `${profil.program_studi} (${profil.jenjang})`],
      ['Angkatan / Kelas', `${profil.angkatan} / ${profil.kelas}`],
      ['Tahun Akademik', `${pengajuan?.tahun_akademik || '-'} ${pengajuan?.semester || ''}`],
      ['Status', pengajuan?.status || '-'],
    ])}
    <table class="data">
      <thead><tr><th style="width:32px">No</th><th style="width:70px">Kode MK</th><th>Mata Kuliah</th><th style="width:44px">SKS</th><th style="width:44px">HM</th></tr></thead>
      <tbody>
        ${details
          .map(
            (item, i) => `<tr>
              <td class="center">${i + 1}</td>
              <td>${esc(item.kode_mk)}</td>
              <td>${esc(item.nama_mk)}</td>
              <td class="center">${item.sks}</td>
              <td class="center">${esc(item.nilai_huruf || '-')}</td>
            </tr>`
          )
          .join('') || '<tr><td colspan="5" class="center">Belum ada mata kuliah</td></tr>'}
      </tbody>
      <tfoot><tr><td colspan="3">Jumlah SKS</td><td class="center">${totalSks}</td><td></td></tr></tfoot>
    </table>
    <div class="small">Dicetak setelah KRS diverifikasi admin.</div>
    ${barcodeSvg(profil.nim)}
    ${signatureBlock(settings || {})}
  </body></html>`;
}

export async function sharePdf(html) {
  const { uri } = await Print.printToFileAsync({ html });
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error('Fitur berbagi file tidak tersedia di perangkat ini');
  }
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    UTI: 'com.adobe.pdf',
    dialogTitle: 'Simpan atau cetak PDF',
  });
}
