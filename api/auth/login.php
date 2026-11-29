<?php
// ===================================================================
// ENDPOINT LOGIN ADMIN SNACK.IN
// Memverifikasi username/email dan kata sandi menggunakan password_hash BCRYPT
// ===================================================================

require_once __DIR__ . '/../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Metode request tidak diizinkan. Gunakan POST.'
    ]);
    exit;
}

// Baca data JSON dari body request
$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);

if (!$data) {
    $data = $_POST;
}

$identifier = trim($data['identifier'] ?? $data['username'] ?? $data['email'] ?? '');
$password = $data['password'] ?? '';

if (empty($identifier) || empty($password)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Username/Email dan kata sandi wajib diisi.'
    ]);
    exit;
}

try {
    $pdo = getDbConnection();

    // Cari admin berdasarkan username ATAU email
    $stmt = $pdo->prepare("SELECT id, username, email, password_hash, role FROM admins WHERE username = :ident OR email = :ident LIMIT 1");
    $stmt->execute([':ident' => $identifier]);
    $admin = $stmt->fetch();

    if (!$admin) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'Username atau email Admin tidak terdaftar.'
        ]);
        exit;
    }

    // Verifikasi password menggunakan password_verify (memeriksa bcrypt hash)
    if (!password_verify($password, $admin['password_hash'])) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'Kata sandi yang Anda masukkan salah.'
        ]);
        exit;
    }

    // Login Berhasil: Regenerasi Session ID untuk mencegah Session Fixation
    session_regenerate_id(true);

    $_SESSION['admin_id'] = $admin['id'];
    $_SESSION['admin_username'] = $admin['username'];
    $_SESSION['admin_email'] = $admin['email'];
    $_SESSION['admin_role'] = $admin['role'];
    $_SESSION['last_activity'] = time();

    echo json_encode([
        'success' => true,
        'message' => 'Login Admin berhasil! Selamat datang di Panel Snack.in.',
        'user' => [
            'id' => $admin['id'],
            'username' => $admin['username'],
            'email' => $admin['email'],
            'role' => $admin['role']
        ]
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Terjadi kesalahan pada server saat login: ' . $e->getMessage()
    ]);
}

