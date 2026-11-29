<?php
// ===================================================================
// ENDPOINT LOGOUT ADMIN SNACK.IN
// Menghancurkan seluruh sesi Admin dan menghapus cookie sesi
// ===================================================================

require_once __DIR__ . '/../config/db.php';

// Bersihkan variabel sesi
$_SESSION = [];

// Hapus cookie sesi dari browser
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(
        session_name(),
        '',
        time() - 42000,
        $params["path"],
        $params["domain"],
        $params["secure"],
        $params["httponly"]
    );
}

// Hancurkan sesi
session_destroy();

echo json_encode([
    'success' => true,
    'message' => 'Anda telah berhasil keluar dari akun Admin. Sesi telah dihancurkan.'
]);

