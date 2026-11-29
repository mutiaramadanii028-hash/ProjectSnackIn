<?php
// ===================================================================
// ENDPOINT PENGELOLAAN KATEGORI ADMIN SNACK.IN
// Memeriksa sesi Admin dengan requireAdminAuth()
// ===================================================================

require_once __DIR__ . '/../middleware/auth.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDbConnection();

try {
    if ($method === 'GET') {
        // Ambil semua kategori beserta hitungan produk
        $stmt = $pdo->query("SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS actual_count 
                             FROM categories c 
                             ORDER BY c.created_at ASC");
        $categories = $stmt->fetchAll();

        $result = array_map(function($c) {
            return [
                'id' => $c['id'],
                'name' => $c['name'],
                'emoji' => $c['emoji'],
                'icon' => $c['icon'],
                'count' => (int)($c['actual_count'] ?? $c['count']),
                'status' => $c['status'] ?? 'active'
            ];
        }, $categories);

        echo json_encode([
            'success' => true,
            'data' => $result
        ]);
        exit;
    }

    // Untuk POST, PUT, DELETE wajib cek session admin
    $admin = requireAdminAuth();

    if ($method === 'POST') {
        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);

        if (!$data || empty($data['name'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Nama kategori wajib diisi.']);
            exit;
        }

        $id = $data['id'] ?? strtolower(preg_replace('/[^a-zA-Z0-9]+/', '-', $data['name']));
        $name = $data['name'];
        $emoji = $data['emoji'] ?? '🍿';
        $icon = $data['icon'] ?? 'Sparkles';

        $stmt = $pdo->prepare("INSERT INTO categories (id, name, emoji, icon, count, status) VALUES (:id, :name, :emoji, :icon, 0, 'active')");
        $stmt->execute([
            ':id' => $id,
            ':name' => $name,
            ':emoji' => $emoji,
            ':icon' => $icon
        ]);

        echo json_encode([
            'success' => true,
            'message' => "Kategori \"{$name}\" berhasil ditambahkan!",
            'category' => ['id' => $id, 'name' => $name, 'emoji' => $emoji]
        ]);
        exit;
    }

    if ($method === 'PUT') {
        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);

        if (!$data || empty($data['id']) || empty($data['name'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID dan nama kategori wajib diisi.']);
            exit;
        }

        $id = $data['id'];
        $name = $data['name'];
        $emoji = $data['emoji'] ?? '🍿';

        $stmt = $pdo->prepare("UPDATE categories SET name = :name, emoji = :emoji WHERE id = :id");
        $stmt->execute([
            ':name' => $name,
            ':emoji' => $emoji,
            ':id' => $id
        ]);

        echo json_encode([
            'success' => true,
            'message' => "Kategori \"{$name}\" berhasil diperbarui."
        ]);
        exit;
    }

    if ($method === 'DELETE') {
        $id = $_GET['id'] ?? null;
        if (!$id) {
            $raw = file_get_contents('php://input');
            $data = json_decode($raw, true);
            $id = $data['id'] ?? null;
        }

        if (!$id) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID Kategori wajib disertakan.']);
            exit;
        }

        $stmt = $pdo->prepare("DELETE FROM categories WHERE id = :id");
        $stmt->execute([':id' => $id]);

        echo json_encode([
            'success' => true,
            'message' => 'Kategori berhasil dihapus.'
        ]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metode tidak didukung.']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Kesalahan server kategori: ' . $e->getMessage()
    ]);
}

