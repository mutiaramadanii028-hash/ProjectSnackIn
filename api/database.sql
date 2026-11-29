-- ===================================================================
-- DATABASE SCHEMA & SEED DATA: SNACK.IN E-COMMERCE
-- Sistem Toko Online Camilan Kiloan Snack.in
-- ===================================================================

CREATE DATABASE IF NOT EXISTS `snackin_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `snackin_db`;

-- 1. TABEL ADMIN (Autentikasi & Hak Akses Pengelolaan)
-- Menyimpan kredensial Admin dengan password_hash (BCRYPT). Tidak menyimpan plain text!
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` VARCHAR(20) NOT NULL DEFAULT 'admin',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Admin Snack.in (Default Username: admin, Password: admin123)
-- Hash BCRYPT: $2y$10$EdBL9WZ5d8FL5wcb0C.z6O9JmE0S68uJYrWBv.Zr2rkBNxCzLPKYS
INSERT INTO `admins` (`username`, `email`, `password_hash`, `role`)
VALUES 
('admin', 'admin@snack.in', '$2y$10$EdBL9WZ5d8FL5wcb0C.z6O9JmE0S68uJYrWBv.Zr2rkBNxCzLPKYS', 'admin')
ON DUPLICATE KEY UPDATE `password_hash` = VALUES(`password_hash`);

-- 2. TABEL KATEGORI CAMILAN
CREATE TABLE IF NOT EXISTS `categories` (
  `id` VARCHAR(50) PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `emoji` VARCHAR(20) DEFAULT '🍿',
  `icon` VARCHAR(50) DEFAULT 'Sparkles',
  `count` INT DEFAULT 0,
  `status` VARCHAR(20) DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `categories` (`id`, `name`, `emoji`, `icon`, `count`, `status`) VALUES
('basreng', 'Basreng', '🍟', 'Flame', 6, 'active'),
('keripik-kaca', 'Keripik Kaca', '🥓', 'Layers', 6, 'active'),
('sosis-goreng', 'Sosis Goreng', '🌭', 'Utensils', 6, 'active'),
('makaroni-pedas', 'Makaroni', '🌶️', 'Zap', 6, 'active'),
('camilan-lain', 'Camilan Tambahan', '🥣', 'Smile', 4, 'active'),
('paket-bundling', 'Paket Bundling', '🎁', 'Package', 8, 'active')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `emoji` = VALUES(`emoji`);

-- 3. TABEL PRODUK CAMILAN
CREATE TABLE IF NOT EXISTS `products` (
  `id` VARCHAR(100) PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `slug` VARCHAR(150) NOT NULL,
  `category_id` VARCHAR(50) NOT NULL,
  `badge` VARCHAR(100) DEFAULT NULL,
  `min_price` INT NOT NULL DEFAULT 5000,
  `description` TEXT,
  `ingredients` TEXT,
  `shelf_life` VARCHAR(100) DEFAULT '6 Bulan dalam kemasan standing pouch kedap udara',
  `pirt` VARCHAR(100) DEFAULT NULL,
  `main_image` VARCHAR(255) DEFAULT NULL,
  `rating` DECIMAL(2,1) DEFAULT 4.9,
  `sold_count` INT DEFAULT 1200,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. TABEL VARIAN UKURAN, HARGA & STOK PRODUK
CREATE TABLE IF NOT EXISTS `product_sizes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` VARCHAR(100) NOT NULL,
  `size` VARCHAR(50) NOT NULL,
  `weight` VARCHAR(50) NOT NULL,
  `price` INT NOT NULL,
  `original_price` INT DEFAULT NULL,
  `stock` INT NOT NULL DEFAULT 50,
  `image` VARCHAR(255) DEFAULT NULL,
  `badge` VARCHAR(100) DEFAULT NULL,
  `sku` VARCHAR(100) DEFAULT NULL,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed Sample Products
INSERT INTO `products` (`id`, `name`, `slug`, `category_id`, `badge`, `min_price`, `description`, `main_image`) VALUES
('snak-basreng-stik-pedas-daun-jeruk', 'Basreng Stik Pedas Daun Jeruk', 'basreng-stik-pedas-daun-jeruk', 'basreng', 'Paling Laris #1', 5000, 'Basreng stik renyah dari ikan tenggiri segar yang digoreng garing, dibalur cabai rawit merah pedas dan taburan daun jeruk purut harum melimpah.', '/Bspdj.full.png'),
('snak-basreng-original', 'Basreng Original', 'basreng-original', 'basreng', 'Gurih Gurih Nyoy', 5000, 'Basreng renyah dengan rasa gurih alami daging ikan pilihan tanpa rasa pedas, cocok dinikmati segala usia.', '/Bso.full.png'),
('snak-keripik-kaca-pedas-daun-jeruk', 'Keripik Kaca Pedas Daun Jeruk', 'keripik-kaca-pedas-daun-jeruk', 'keripik-kaca', 'Best Seller', 5000, 'Keripik kaca tipis transparan super kriuk dengan lumuran bumbu cabai rawit segar dan irisan daun jeruk harum.', '/Kkpdj.full.png'),
('snak-sosis-goreng-original', 'Sosis Goreng Original', 'sosis-goreng-original', 'sosis-goreng', 'Favorit Baru', 5000, 'Sosis olahan daging sapi dan ayam premium yang digoreng krispi dengan bumbu gurih khas Snack.in.', '/so.full.jpg'),
('snak-makaroni-pedas-daun-jeruk', 'Makaroni Pedas Daun Jeruk', 'makaroni-pedas-daun-jeruk', 'makaroni-pedas', 'Super Renyah', 5000, 'Makaroni mekar gurih dan renyah berpadu dengan kepedasan cabai rawit kering asli dan daun jeruk purut.', '/Mpdj.full.png')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- Seed Product Sizes
INSERT INTO `product_sizes` (`product_id`, `size`, `weight`, `price`, `original_price`, `stock`, `image`, `badge`, `sku`) VALUES
('snak-basreng-stik-pedas-daun-jeruk', '75 gram', '75g', 5000, 7000, 50, '/Bspdj.75.png', 'Ukuran Mini Hemat', 'SNACK-BASRENG-75'),
('snak-basreng-stik-pedas-daun-jeruk', '150 gram', '150g', 10000, 13000, 40, '/Bspdj.150.png', 'Pas Buat Nonton', 'SNACK-BASRENG-150'),
('snak-basreng-stik-pedas-daun-jeruk', '250 gram', '250g', 18000, 22000, 35, '/Bspdj.250.png', 'Favorit Pelanggan', 'SNACK-BASRENG-250'),
('snak-basreng-stik-pedas-daun-jeruk', '500 gram', '500g', 25000, 32000, 20, '/Bspdj.500.png', 'Paling Puas Kiloan', 'SNACK-BASRENG-500'),

('snak-sosis-goreng-original', '75 gram', '75g', 5000, 7000, 50, '/so.75.jpg', 'Ukuran Mini Hemat', 'SNACK-SOSIS-75'),
('snak-sosis-goreng-original', '150 gram', '150g', 10000, 13000, 40, '/so.150.jpg', 'Pas Buat Nonton', 'SNACK-SOSIS-150'),
('snak-sosis-goreng-original', '250 gram', '250g', 18000, 22000, 35, '/so.250.jpg', 'Favorit Pelanggan', 'SNACK-SOSIS-250'),
('snak-sosis-goreng-original', '500 gram', '500g', 25000, 32000, 20, '/so.500.jpg', 'Paling Puas Kiloan', 'SNACK-SOSIS-500')
ON DUPLICATE KEY UPDATE `price` = VALUES(`price`);

-- 5. TABEL PESANAN PELANGGAN
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_number` VARCHAR(50) NOT NULL UNIQUE,
  `customer_name` VARCHAR(100) NOT NULL,
  `customer_phone` VARCHAR(30) NOT NULL,
  `customer_address` TEXT,
  `payment_method` VARCHAR(50) DEFAULT 'QRIS',
  `notes` TEXT,
  `subtotal` INT NOT NULL DEFAULT 0,
  `shipping_cost` INT NOT NULL DEFAULT 0,
  `discount` INT NOT NULL DEFAULT 0,
  `grand_total` INT NOT NULL DEFAULT 0,
  `status` VARCHAR(50) NOT NULL DEFAULT 'Menunggu Konfirmasi',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `confirmed_at` TIMESTAMP NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. TABEL RINCIAN ITEM PESANAN
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `product_id` VARCHAR(100),
  `product_name` VARCHAR(150) NOT NULL,
  `size` VARCHAR(50) NOT NULL,
  `variant` VARCHAR(100) DEFAULT 'Original',
  `quantity` INT NOT NULL DEFAULT 1,
  `price` INT NOT NULL,
  `total` INT NOT NULL,
  `image` VARCHAR(255) DEFAULT NULL,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. TABEL INFORMASI TOKO SNACK.IN
CREATE TABLE IF NOT EXISTS `store_info` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `store_name` VARCHAR(100) NOT NULL DEFAULT 'Snack.in',
  `tagline` VARCHAR(200) NOT NULL DEFAULT 'Camilan Enak, Gak Perlu Banyak.',
  `hero_title` VARCHAR(200) NOT NULL DEFAULT 'Lagi Pengen Ngemil? Snack.in Aja!',
  `hero_subtitle` TEXT,
  `phone` VARCHAR(30) NOT NULL DEFAULT '6285840043843',
  `phone_formatted` VARCHAR(30) NOT NULL DEFAULT '0858-4004-3843',
  `email` VARCHAR(100) NOT NULL DEFAULT 'halo@snack.in',
  `address` TEXT,
  `working_hours` VARCHAR(100) NOT NULL DEFAULT 'Buka Setiap Hari: 08.00 - 21.00 WIB'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `store_info` (`id`, `store_name`, `tagline`, `hero_title`, `hero_subtitle`, `phone`, `phone_formatted`, `email`, `address`, `working_hours`) VALUES
(1, 'Snack.in', 'Camilan Enak, Gak Perlu Banyak.', 'Lagi Pengen Ngemil? Snack.in Aja!', 'Spesialis camilan kiloan renyah, gurih, dan pedas nagih khas nusantara. Dibalut bumbu rempah daun jeruk melimpah, dikemas dalam berbagai pilihan ukuran pas di kantong mulai Rp5.000!', '6285840043843', '0858-4004-3843', 'halo@snack.in', 'Sentra Kuliner Camilan Nusantara, Bandung, Jawa Barat', 'Buka Setiap Hari: 08.00 - 21.00 WIB')
ON DUPLICATE KEY UPDATE `store_name` = VALUES(`store_name`), `hero_title` = VALUES(`hero_title`);

