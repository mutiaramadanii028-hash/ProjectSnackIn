// Helper Pengelolaan & Resolusi Foto Produk Snack.in
// Disiapkan agar pada Proses 2, sumber foto dapat langsung berasal dari database backend PHP/MySQL
// tanpa perlu mengubah kode komponen frontend.

// Base URL backend untuk file upload (dapat dikonfigurasi via environment variable)
export const BACKEND_IMAGE_BASE_URL = import.meta.env?.VITE_BACKEND_URL || '';

/**
 * Placeholder SVG cadangan resmi Snack.in jika foto belum diunggah atau gagal dimuat
 * Menggunakan palet brand: Merah (#D32F2F), Oranye (#EE4D2D), Kuning (#FFB800), Krem (#FFF8F0)
 */
export const DEFAULT_FALLBACK_IMAGE = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="%23FFF6EE" />
      <stop offset="100%" stop-color="%23FFEFE2" />
    </linearGradient>
    <linearGradient id="badgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="%23D32F2F" />
      <stop offset="100%" stop-color="%23FF7A00" />
    </linearGradient>
  </defs>
  <rect width="400" height="400" fill="url(%23bgGrad)" />
  <circle cx="200" cy="170" r="70" fill="url(%23badgeGrad)" opacity="0.15" />
  <circle cx="200" cy="170" r="54" fill="url(%23badgeGrad)" />
  <!-- Flame Icon -->
  <path d="M200 135 C200 135 208 147 208 156 C208 160.5 204.5 164 200 164 C195.5 164 192 160.5 192 156 C192 153 193.5 148 193.5 148 C187 153 182 161 182 170 C182 182 191.5 192 204 192 C216 192 226 182 226 170 C226 155 212 142 200 135 Z" fill="%23FFF275" />
  <text x="200" y="270" font-family="sans-serif" font-weight="800" font-size="20" fill="%23D32F2F" text-anchor="middle">Foto Segera Tersedia</text>
  <text x="200" y="296" font-family="sans-serif" font-weight="600" font-size="14" fill="%237E7771" text-anchor="middle">Snack.in — Camilan Enak, Gak Perlu Banyak.</text>
</svg>`;

/**
 * Resolver URL foto produk:
 * Mendukung URL eksternal (CDN/Cloudinary/S3) maupun path relatif dari backend uploads (Proses 2)
 * @param {string|null|undefined} imagePath - Path atau URL gambar
 * @param {string} category - Kategori produk untuk contextual fallback
 * @returns {string} URL gambar siap pakai
 */
export const resolveProductImage = (imagePath, category = 'basreng') => {
  if (!imagePath || typeof imagePath !== 'string' || imagePath.trim() === '') {
    return DEFAULT_FALLBACK_IMAGE;
  }

  const trimmed = imagePath.trim();

  // Jika URL penuh (http:// atau https:// atau data:)
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }

  // Jika path relatif dari server backend PHP/MySQL (misal: "uploads/products/basreng_75g.jpg")
  if (BACKEND_IMAGE_BASE_URL) {
    const cleanBase = BACKEND_IMAGE_BASE_URL.replace(/\/+$/, '');
    const cleanPath = trimmed.replace(/^\/+/, '');
    return `${cleanBase}/${cleanPath}`;
  }

  // Dukungan deployment hosting statis / subpath (misal: GitHub Pages /ProjectSnackIn, Vercel, Netlify)
  let subpath = '';
  if (typeof window !== 'undefined' && window.location.pathname.includes('/ProjectSnackIn')) {
    subpath = '/ProjectSnackIn';
  } else if (import.meta.env?.BASE_URL && import.meta.env.BASE_URL !== '/' && !import.meta.env.BASE_URL.startsWith('.')) {
    subpath = import.meta.env.BASE_URL.replace(/\/+$/, '');
  }

  if (trimmed.startsWith('/')) {
    if (subpath) {
      return `${subpath}${trimmed}`;
    }
    return trimmed;
  }

  if (subpath) {
    return `${subpath}/${trimmed}`;
  }

  return trimmed;
};

/**
 * Ambil foto utama produk
 */
export const getProductMainImage = (product) => {
  if (!product) return DEFAULT_FALLBACK_IMAGE;
  return resolveProductImage(product.mainImage || product.image, product.category);
};

/**
 * Ambil foto spesifik untuk variasi ukuran tertentu (Ketentuan 2 & 3)
 * @param {Object} product - Objek produk lengkap
 * @param {string} sizeName - Nama ukuran (75 gram, 150 gram, 250 gram, 500 gram, atau full)
 */
export const getProductSizeImage = (product, sizeName) => {
  if (!product) return DEFAULT_FALLBACK_IMAGE;

  // Jika ukuran adalah full atau tidak ada sizeName spesifik
  if (!sizeName || sizeName.toLowerCase().includes('full')) {
    return getProductMainImage(product);
  }

  // Cari di dalam array sizeVariants
  const matchingVariant = product.sizeVariants?.find(
    (v) => v.size?.toLowerCase() === sizeName?.toLowerCase()
  );

  if (matchingVariant && matchingVariant.image) {
    return resolveProductImage(matchingVariant.image, product.category);
  }

  // Fallback ke foto utama jika variasi belum memiliki foto sendiri
  return getProductMainImage(product);
};
