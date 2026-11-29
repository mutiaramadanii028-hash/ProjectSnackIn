<?php
// ===================================================================
// ENDPOINT UNGGAH FOTO PRODUK ADMIN SNACK.IN
// Memeriksa autentikasi Admin, validasi MIME/ekstensi, simpan ke public/
// ===================================================================

require_once __DIR__ . '/../middleware/auth.php';

$admin = requireAdminAuth();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Gunakan metode POST untuk mengunggah gambar.']);
    exit;
}

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'File gambar tidak ditemukan atau gagal diunggah.']);
    exit;
}

$file = $_FILES['image'];
$allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
$allowedExts = ['jpg', 'jpeg', 'png', 'webp'];

$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

// Validasi tipe file
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

if (!in_array($mimeType, $allowedTypes) || !in_array($ext, $allowedExts)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Format file tidak didukung. Harap unggah file foto dengan format JPG, PNG, atau WEBP.'
    ]);
    exit;
}

// Batasi ukuran maksimal 5MB
$maxSize = 5 * 1024 * 1024;
if ($file['size'] > $maxSize) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Ukuran file foto melebihi batas maksimal 5MB.']);
    exit;
}

// Tentukan direktori tujuan upload (public folder di project root)
$uploadDir = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'public';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

$cleanBaseName = preg_replace('/[^a-zA-Z0-9_\-]/', '', pathinfo($file['name'], PATHINFO_FILENAME));
$newFileName = 'snack_' . time() . '_' . $cleanBaseName . '.' . $ext;
$targetPath = $uploadDir . DIRECTORY_SEPARATOR . $newFileName;

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Gagal menyimpan file foto ke server.']);
    exit;
}

$publicUrl = '/' . $newFileName;

echo json_encode([
    'success' => true,
    'message' => 'Foto produk berhasil diunggah!',
    'imageUrl' => $publicUrl,
    'fileName' => $newFileName
]);

