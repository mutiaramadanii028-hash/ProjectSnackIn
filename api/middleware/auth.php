<?php
// ===================================================================
// MIDDLEWARE AUTENTIKASI ADMIN SNACK.IN
// Memeriksa sesi Admin sebelum memberikan akses ke endpoint terproteksi
// ===================================================================

require_once __DIR__ . '/../config/db.php';

/**
 * Validasi apakah request berasal dari Admin yang telah login
 */
function requireAdminAuth() {
    // Periksa apakah sesi admin_id ada
    if (empty($_SESSION['admin_id'])) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'authenticated' => false,
            'message' => 'Akses ditolak. Anda belum login atau sesi telah berakhir. Silakan login kembali melalui /admin/login.'
        ]);
        exit;
    }

    // Periksa masa berlaku sesi (misal: 2 jam)
    $maxInactivity = 7200; // 2 jam dalam detik
    if (isset($_SESSION['last_activity']) && (time() - $_SESSION['last_activity'] > $maxInactivity)) {
        // Sesi telah kedaluwarsa, hancurkan sesi
        session_unset();
        session_destroy();

        http_response_code(401);
        echo json_encode([
            'success' => false,
            'authenticated' => false,
            'session_expired' => true,
            'message' => 'Sesi login telah berakhir karena tidak ada aktivitas. Silakan login kembali.'
        ]);
        exit;
    }

    // Perbarui waktu aktivitas terakhir
    $_SESSION['last_activity'] = time();

    return [
        'id' => $_SESSION['admin_id'],
        'username' => $_SESSION['admin_username'] ?? 'admin',
        'email' => $_SESSION['admin_email'] ?? '',
        'role' => $_SESSION['admin_role'] ?? 'admin'
    ];
}

