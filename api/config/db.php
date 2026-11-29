<?php
// ===================================================================
// KONFIGURASI DATABASE & KONEKSI PDO SNACK.IN
// Mendukung MySQL (XAMPP / Production) dengan auto-fallback SQLite
// ===================================================================

// Set CORS Header agar dapat diakses dari Frontend React (Vite http://localhost:5173 atau port lain)
if (php_sapi_name() !== 'cli' && !headers_sent()) {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? 'http://localhost:5173';
    header("Access-Control-Allow-Origin: $origin");
    header("Access-Control-Allow-Credentials: true");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
    header("Content-Type: application/json; charset=UTF-8");
}

// Tangani Request Preflight OPTIONS
if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Inisialisasi Sesi PHP secara aman
if (php_sapi_name() !== 'cli' && session_status() === PHP_SESSION_NONE && !headers_sent()) {
    ini_set('session.cookie_httponly', 1);
    ini_set('session.use_only_cookies', 1);
    // 2 jam lifetime
    ini_set('session.gc_maxlifetime', 7200);
    session_start();
}

/**
 * Dapatkan koneksi PDO ke database
 * Prioritas: MySQL -> Auto-fallback ke SQLite
 * @return PDO
 */
function getDbConnection() {
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $dbHost = getenv('DB_HOST') ?: 'localhost';
    $dbName = getenv('DB_NAME') ?: 'snackin_db';
    $dbUser = getenv('DB_USER') ?: 'root';
    $dbPass = getenv('DB_PASS') ?: '';
    $dbPort = getenv('DB_PORT') ?: '3306';

    try {
        // Coba koneksi ke MySQL
        $dsn = "mysql:host={$dbHost};port={$dbPort};dbname={$dbName};charset=utf8mb4";
        $pdo = new PDO($dsn, $dbUser, $dbPass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        return $pdo;
    } catch (PDOException $mysqlEx) {
        // Jika MySQL belum aktif atau database belum dibuat, gunakan SQLite sebagai fallback
        $sqlitePath = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'snackin.sqlite';
        try {
            $pdo = new PDO("sqlite:" . $sqlitePath, null, null, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]);
            initSqliteSchema($pdo);
            return $pdo;
        } catch (PDOException $sqliteEx) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Gagal menghubungkan ke database: ' . $mysqlEx->getMessage()
            ]);
            exit;
        }
    }
}

/**
 * Inisialisasi skema dan admin default jika menggunakan SQLite
 */
function initSqliteSchema($pdo) {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS admins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'admin',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS categories (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            emoji TEXT DEFAULT '🍿',
            icon TEXT DEFAULT 'Sparkles',
            count INTEGER DEFAULT 0,
            status TEXT DEFAULT 'active'
        );

        CREATE TABLE IF NOT EXISTS products (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            slug TEXT NOT NULL,
            category_id TEXT NOT NULL,
            badge TEXT,
            min_price INTEGER DEFAULT 5000,
            description TEXT,
            main_image TEXT,
            rating REAL DEFAULT 4.9,
            sold_count INTEGER DEFAULT 1200
        );

        CREATE TABLE IF NOT EXISTS product_sizes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id TEXT NOT NULL,
            size TEXT NOT NULL,
            weight TEXT NOT NULL,
            price INTEGER NOT NULL,
            original_price INTEGER,
            stock INTEGER DEFAULT 50,
            image TEXT,
            badge TEXT,
            sku TEXT
        );

        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_number TEXT NOT NULL UNIQUE,
            customer_name TEXT NOT NULL,
            customer_phone TEXT NOT NULL,
            customer_address TEXT,
            payment_method TEXT DEFAULT 'QRIS',
            notes TEXT,
            subtotal INTEGER DEFAULT 0,
            shipping_cost INTEGER DEFAULT 0,
            discount INTEGER DEFAULT 0,
            grand_total INTEGER DEFAULT 0,
            status TEXT DEFAULT 'Menunggu Konfirmasi',
            stock_deducted INTEGER DEFAULT 0,
            stock_restored INTEGER DEFAULT 0,
            stock_deducted_at DATETIME,
            stock_restored_at DATETIME,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            confirmed_at DATETIME
        );

        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            product_id TEXT,
            product_name TEXT NOT NULL,
            size TEXT NOT NULL,
            variant TEXT DEFAULT 'Original',
            quantity INTEGER DEFAULT 1,
            price INTEGER NOT NULL,
            total INTEGER NOT NULL,
            image TEXT
        );

        CREATE TABLE IF NOT EXISTS stock_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_number TEXT,
            product_name TEXT NOT NULL,
            size TEXT NOT NULL,
            variant TEXT,
            type TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            stock_before INTEGER NOT NULL,
            stock_after INTEGER NOT NULL,
            description TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS store_info (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            store_name TEXT DEFAULT 'Snack.in',
            tagline TEXT DEFAULT 'Camilan Enak, Gak Perlu Banyak.',
            hero_title TEXT DEFAULT 'Lagi Ngemil? Snack.in Aja!',
            hero_subtitle TEXT,
            phone TEXT DEFAULT '6285840043843',
            phone_formatted TEXT DEFAULT '0858-4004-3843',
            email TEXT DEFAULT 'halo@snack.in',
            address TEXT DEFAULT 'Sentra Kuliner Camilan Nusantara, Bandung, Jawa Barat',
            working_hours TEXT DEFAULT 'Buka Setiap Hari: 08.00 - 21.00 WIB'
        );
    ");

    // Migrasi kolom tambahan tabel orders dan order_items secara aman
    $migrations = [
        "ALTER TABLE orders ADD COLUMN stock_deducted INTEGER DEFAULT 0",
        "ALTER TABLE orders ADD COLUMN stock_restored INTEGER DEFAULT 0",
        "ALTER TABLE orders ADD COLUMN stock_deducted_at DATETIME",
        "ALTER TABLE orders ADD COLUMN stock_restored_at DATETIME",
        "ALTER TABLE order_items ADD COLUMN image TEXT"
    ];
    foreach ($migrations as $sql) {
        try {
            $pdo->exec($sql);
        } catch (Exception $ignored) {
            // Kolom sudah ada
        }
    }

    // Pastikan admin default tersedia dengan bcrypt password_hash
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM admins WHERE username = 'admin' OR email = 'admin@snack.in'");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $defaultHash = password_hash('admin123', PASSWORD_BCRYPT);
        $insertAdmin = $pdo->prepare("INSERT INTO admins (username, email, password_hash, role) VALUES ('admin', 'admin@snack.in', :hash, 'admin')");
        $insertAdmin->execute([':hash' => $defaultHash]);
    }

    // Pastikan kategori default tersedia
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM categories");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $categories = [
            ['basreng', 'Basreng', '🍟', 'Flame', 6],
            ['keripik-kaca', 'Keripik Kaca', '🥓', 'Layers', 6],
            ['sosis-goreng', 'Sosis Goreng', '🌭', 'Utensils', 6],
            ['makaroni-pedas', 'Makaroni', '🌶️', 'Zap', 6],
            ['camilan-lain', 'Camilan Tambahan', '🥣', 'Smile', 4],
            ['paket-bundling', 'Paket Bundling', '🎁', 'Package', 8],
        ];
        $insertCat = $pdo->prepare("INSERT INTO categories (id, name, emoji, icon, count) VALUES (?, ?, ?, ?, ?)");
        foreach ($categories as $cat) {
            $insertCat->execute($cat);
        }
    }

    // Pastikan store_info default tersedia
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM store_info");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $pdo->exec("INSERT INTO store_info (id, store_name, tagline, hero_title, hero_subtitle, phone, phone_formatted, email, address, working_hours)
            VALUES (1, 'Snack.in', 'Camilan Enak, Gak Perlu Banyak.', 'Lagi Ngemil? Snack.in Aja!', 'Spesialis camilan kiloan renyah, gurih, dan pedas nagih khas nusantara. Dibalut bumbu rempah daun jeruk melimpah, dikemas dalam berbagai pilihan ukuran pas di kantong mulai Rp5.000!', '6285840043843', '0858-4004-3843', 'halo@snack.in', 'Sentra Kuliner Camilan Nusantara, Bandung, Jawa Barat', 'Buka Setiap Hari: 08.00 - 21.00 WIB')");
    }

    // Pastikan pesanan demo default tersedia jika tabel kosong
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM orders");
    $stmt->execute();
    if ($stmt->fetchColumn() == 0) {
        $pdo->exec("INSERT INTO orders (id, order_number, customer_name, customer_phone, customer_address, payment_method, notes, subtotal, shipping_cost, discount, grand_total, status) 
            VALUES (1, 'SNK-261031-1024', 'Anisa Rahmawati', '081298765432', 'Jl. Dago Asri No. 18, Bandung', 'QRIS', 'Tolong packing daun jeruknya yang harum ya min', 45500, 12000, 0, 57500, 'Menunggu Konfirmasi')");
        $pdo->exec("INSERT INTO order_items (order_id, product_id, product_name, size, variant, quantity, price, total) 
            VALUES (1, 'snak-basreng-balado', 'Basreng Rasa Balado', '250 gram', 'Pedas Balado Daun Jeruk (Sedang)', 2, 18000, 36000),
                   (1, 'snak-keripik-kaca-pedas', 'Keripik Kaca Ekstra Pedas (Beling)', '150 gram', 'Pedas Jeruk Nampol', 1, 9500, 9500)");
    }
}
