/**
 * Helper untuk perhitungan berat produk dan estimasi waktu pemrosesan pesanan Snack.in
 * Aturan:
 * - Total berat <= 1 kg (1000 gram): Proses normal
 * - Total berat > 1 kg (1000 gram): Estimasi waktu persiapan sekitar 2–3 hari sebelum dikirim
 */

/**
 * Konversi string ukuran/berat menjadi angka dalam satuan gram.
 * Mendukung format: "75 gram", "150 gram", "250 gram", "500 gram", "1 kg", "1.5 kg", "500g", "75g", dll.
 * @param {string|number} sizeStr
 * @returns {number} berat dalam gram
 */
export const parseWeightInGrams = (sizeStr) => {
  if (!sizeStr && sizeStr !== 0) return 0;
  if (typeof sizeStr === 'number') return sizeStr;

  const str = String(sizeStr).toLowerCase().trim();

  // Pola perkalian paket bundling (misal: "2x 150g", "3x 250 gram", "4x 250g", "2 x 500g", "2x 1kg")
  const bundleMatch = str.match(/([0-9]+)\s*[xX*]\s*([0-9]+(?:[.,][0-9]+)?)\s*(kg|kilo|kilogram|gram|gr|g)?/i);
  if (bundleMatch) {
    const count = parseInt(bundleMatch[1], 10);
    const rawVal = parseFloat(bundleMatch[2].replace(',', '.'));
    const unit = (bundleMatch[3] || '').toLowerCase();
    const isKg = /kg|kilo|kilogram/.test(unit);
    const gramsPerItem = isKg ? Math.round(rawVal * 1000) : Math.round(rawVal);
    return count * gramsPerItem;
  }

  // Pola kilogram (kg / kilo / kilogram)
  const kgMatch = str.match(/([0-9]+(?:[.,][0-9]+)?)\s*(?:kg|kilo|kilogram)/i);
  if (kgMatch) {
    const val = parseFloat(kgMatch[1].replace(',', '.'));
    return Math.round(val * 1000);
  }

  // Pola gram (gram / gr / g)
  const gramMatch = str.match(/([0-9]+(?:[.,][0-9]+)?)\s*(?:gram|gr|g)/i);
  if (gramMatch) {
    const val = parseFloat(gramMatch[1].replace(',', '.'));
    return Math.round(val);
  }

  // Angka polos
  const numMatch = str.match(/([0-9]+(?:[.,][0-9]+)?)/);
  if (numMatch) {
    const val = parseFloat(numMatch[1].replace(',', '.'));
    return Math.round(val);
  }

  return 0;
};

/**
 * Hitung total berat dari daftar item pesanan
 * @param {Array} items - Array objek item [{ size, weight, quantity }]
 * @returns {number} total berat dalam gram
 */
export const calculateTotalWeightInGrams = (items = []) => {
  if (!Array.isArray(items)) return 0;
  return items.reduce((total, item) => {
    const weightPerUnit = parseWeightInGrams(item.size || item.weight || item.product?.weight);
    const qty = Number(item.quantity) || 1;
    return total + (weightPerUnit * qty);
  }, 0);
};

/**
 * Cek apakah total berat melebihi 1 kilogram (1000 gram)
 * Ketentuan:
 * - <= 1 kg (1000 gram): proses normal (false)
 * - > 1 kg (1000 gram): persiapan 2–3 hari (true)
 * @param {number} totalWeightInGrams
 * @returns {boolean}
 */
export const isOverWeightLimit = (totalWeightInGrams) => {
  return Number(totalWeightInGrams) > 1000;
};

/**
 * Format berat ramah pengguna (contoh: "750 gram", "1,5 kg")
 * @param {number} weightInGrams
 * @returns {string}
 */
export const formatWeightDisplay = (weightInGrams) => {
  const g = Number(weightInGrams) || 0;
  if (g >= 1000) {
    const kg = g / 1000;
    return `${kg.toLocaleString('id-ID', { maximumFractionDigits: 2 })} kg`;
  }
  return `${g.toLocaleString('id-ID')} gram`;
};

/**
 * Teks resmi informasi pesanan melebihi 1 kg sesuai spesifikasi ketentuan Snack.in
 */
export const WEIGHT_NOTICE_MESSAGE = 
  "Informasi Pesanan: Total pesanan Anda melebihi 1 kg. Pesanan membutuhkan waktu persiapan sekitar 2-3 hari sebelum dikirim. Terima kasih atas pengertiannya.";

