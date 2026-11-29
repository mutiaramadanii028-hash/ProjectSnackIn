<?php
// ===================================================================
// ENDPOINT CEK SESI ADMIN SNACK.IN
// Memeriksa apakah admin masih aktif terautentikasi
// ===================================================================

require_once __DIR__ . '/../config/db.php';

if (empty($_SESSION['admin_id'])) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'authenticated' => false,
        'message' => 'Belum ada sesi admin yang aktif.'
    ]);
    exit;
}

// Periksa batas inaktivitas sesi (2 jam)
$maxInactivity = 7200;
if (isset($_SESSION['last_activity']) && (time() - $_SESSION['last_activity'] > $maxInactivity)) {
    session_unset();
    session_destroy();

    http_response_code(401);
    echo json_encode([
        'success' => false,
        'authenticated' => false,
        'session_expired' => true,
        'message' => 'Sesi admin telah kedaluwarsa. Silakan login kembali.'
    ]);
    exit;
}

// Perbarui waktu aktivitas terakhir
$_SESSION['last_activity'] = time();

echo json_encode([
    'success' => true,
    'authenticated' => true,
    'user' => [
        'id' => $_SESSION['admin_id'],
        'username' => $_SESSION['admin_username'] ?? 'admin',
        'email' => $_SESSION['admin_email'] ?? '',
        'role' => $_SESSION['admin_role'] ?? 'admin'
    ]
]);

