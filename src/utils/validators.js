const PHONE_RE = /^(08|\+628)[0-9]{7,13}$/;
const NPM_RE = /^[A-Z0-9]{4,20}$/;
const KODE_RE = /^[A-Z0-9]{3,10}$/;

function text(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value).trim();
}

export function validateLogin(values) {
  const errors = {};
  const nama = text(values.nama);
  const npm = text(values.npm).toUpperCase();

  if (!nama) {
    errors.nama = 'Nama wajib diisi';
  }
  if (!npm) {
    errors.npm = 'NPM wajib diisi';
  } else if (!NPM_RE.test(npm)) {
    errors.npm = 'NPM 4 sampai 20 karakter huruf besar atau angka';
  }

  return errors;
}

export function validateMahasiswa(values) {
  const errors = {};
  const nama = text(values.nama);
  const gender = text(values.gender);
  const prodi = text(values.program_studi);
  const ponsel = text(values.ponsel);

  if (!nama) {
    errors.nama = 'Nama wajib diisi';
  } else if (nama.length < 3) {
    errors.nama = 'Nama minimal 3 karakter';
  } else if (nama.length > 100) {
    errors.nama = 'Nama maksimal 100 karakter';
  }

  if (!gender) {
    errors.gender = 'Jenis kelamin wajib dipilih';
  } else if (gender !== 'L' && gender !== 'P') {
    errors.gender = 'Jenis kelamin harus L atau P';
  }

  if (!prodi) {
    errors.program_studi = 'Program studi wajib dipilih';
  } else if (prodi.length > 100) {
    errors.program_studi = 'Program studi maksimal 100 karakter';
  }

  if (!ponsel) {
    errors.ponsel = 'Nomor ponsel wajib diisi';
  } else if (!PHONE_RE.test(ponsel)) {
    errors.ponsel = 'Format nomor ponsel tidak valid (contoh: 081234567890)';
  }

  return errors;
}

export function validateMatakuliah(values) {
  const errors = {};
  const kode = text(values.kode_mk);
  const nama = text(values.nama_mk);
  const sks = text(values.sks);

  if (!kode) {
    errors.kode_mk = 'Kode mata kuliah wajib diisi';
  } else if (!KODE_RE.test(kode)) {
    errors.kode_mk = 'Kode mata kuliah 3 sampai 10 karakter huruf besar atau angka';
  }

  if (!nama) {
    errors.nama_mk = 'Nama mata kuliah wajib diisi';
  } else if (nama.length < 3) {
    errors.nama_mk = 'Nama mata kuliah minimal 3 karakter';
  } else if (nama.length > 100) {
    errors.nama_mk = 'Nama mata kuliah maksimal 100 karakter';
  }

  if (!sks) {
    errors.sks = 'SKS wajib diisi';
  } else if (!/^\d+$/.test(sks) || Number(sks) < 1 || Number(sks) > 6) {
    errors.sks = 'SKS harus bilangan bulat 1 sampai 6';
  }

  return errors;
}
