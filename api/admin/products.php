<?php
// ===================================================================
// ENDPOINT PENGELOLAAN PRODUK & UKURAN ADMIN SNACK.IN
// Memeriksa sesi Admin dengan requireAdminAuth()
// ===================================================================

require_once __DIR__ . '/../middleware/auth.php';

// Lindungi seluruh endpoint ini untuk Admin
$admin = requireAdminAuth();
$pdo = getDbConnection();

$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($method === 'GET') {
        // Ambil semua produk beserta varian ukurannya
        $stmt = $pdo->query("SELECT p.*, c.name AS category_name, c.emoji AS category_emoji 
                             FROM products p 
                             LEFT JOIN categories c ON p.category_id = c.id 
                             ORDER BY p.created_at DESC");
        $products = $stmt->fetchAll();

        // Ambil ukuran untuk setiap produk
        $sizeStmt = $pdo->prepare("SELECT * FROM product_sizes WHERE product_id = :pid ORDER BY price ASC");

        $result = [];
        foreach ($products as $p) {
            $sizeStmt->execute([':pid' => $p['id']]);
            $sizes = $sizeStmt->fetchAll();

            $result[] = [
                'id' => $p['id'],
                'name' => $p['name'],
                'slug' => $p['slug'],
                'category' => $p['category_id'],
                'categoryName' => $p['category_name'] ?? $p['category_id'],
                'categoryEmoji' => $p['category_emoji'] ?? '🍿',
                'badge' => $p['badge'],
                'minPrice' => (int)$p['min_price'],
                'description' => $p['description'],
                'mainImage' => $p['main_image'],
                'image' => $p['main_image'],
                'rating' => (float)$p['rating'],
                'soldCount' => (int)$p['sold_count'],
                'sizeVariants' => array_map(function($s) {
                    return [
                        'id' => $s['id'],
                        'size' => $s['size'],
                        'weight' => $s['weight'],
                        'price' => (int)$s['price'],
                        'originalPrice' => $s['original_price'] ? (int)$s['original_price'] : null,
                        'stock' => (int)$s['stock'],
                        'image' => $s['image'],
                        'badge' => $s['badge'],
                        'sku' => $s['sku']
                    ];
                }, $sizes)
            ];
        }

        echo json_encode([
            'success' => true,
            'data' => $result
        ]);
        exit;
    }

    if ($method === 'PUT') {
        // Perbarui data produk dan ukuran
        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);

        if (!$data || empty($data['id'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'ID Produk wajib diisi.']);
            exit;
        }

        $id = $data['id'];
        $name = $data['name'] ?? '';
        $category = $data['category'] ?? '';
        $mainImage = $data['mainImage'] ?? $data['image'] ?? null;
        $sizeVariants = $data['sizeVariants'] ?? [];

        // Hitung harga termurah dari varian
        $minPrice = 5000;
        if (!empty($sizeVariants)) {
            $prices = array_column($sizeVariants, 'price');
            $minPrice = min($prices);
        }

        // Update tabel products
        $updateProd = $pdo->prepare("UPDATE products SET name = :name, category_id = :category, min_price = :min_price, main_image = COALESCE(:main_image, main_image) WHERE id = :id");
        $updateProd->execute([
            ':name' => $name,
            ':category' => $category,
            ':min_price' => $minPrice,
            ':main_image' => $mainImage,
            ':id' => $id
        ]);

        // Update varian ukuran jika dikirimkan
        if (!empty($sizeVariants)) {
            $updateSize = $pdo->prepare("UPDATE product_sizes SET price = :price, stock = :stock, image = COALESCE(:image, image) WHERE product_id = :pid AND size = :size");
            $insertSize = $pdo->prepare("INSERT INTO product_sizes (product_id, size, weight, price, stock, image) VALUES (:pid, :size, :weight, :price, :stock, :image)");

            foreach ($sizeVariants as $v) {
                $check = $pdo->prepare("SELECT id FROM product_sizes WHERE product_id = :pid AND size = :size");
                $check->execute([':pid' => $id, ':size' => $v['size']]);
                if ($check->fetch()) {
                    $updateSize->execute([
                        ':price' => (int)$v['price'],
                        ':stock' => (int)$v['stock'],
                        ':image' => $v['image'] ?? null,
                        ':pid' => $id,
                        ':size' => $v['size']
                    ]);
                } else {
                    $insertSize->execute([
                        ':pid' => $id,
                        ':size' => $v['size'],
                        ':weight' => $v['weight'] ?? $v['size'],
                        ':price' => (int)$v['price'],
                        ':stock' => (int)$v['stock'],
                        ':image' => $v['image'] ?? null
                    ]);
                }
            }
        }

        echo json_encode([
            'success' => true,
            'message' => "Produk \"{$name}\" berhasil diperbarui oleh Admin."
        ]);
        exit;
    }

    if ($method === 'POST') {
        // Tambah produk baru
        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);

        if (!$data || empty($data['name']) || empty($data['category'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Nama camilan dan kategori wajib diisi.']);
            exit;
        }

        $id = $data['id'] ?? ('snak-' . strtolower(preg_replace('/[^a-zA-Z0-9]+/', '-', $data['name'])));
        $name = $data['name'];
        $slug = strtolower(preg_replace('/[^a-zA-Z0-9]+/', '-', $name));
        $category = $data['category'];
        $badge = $data['badge'] ?? 'Menu Baru';
        $desc = $data['description'] ?? 'Camilan lezat dan renyah khas Snack.in.';
        $mainImage = $data['mainImage'] ?? $data['image'] ?? '/Bspdj.full.png';
        $sizeVariants = $data['sizeVariants'] ?? [
            ['size' => '75 gram', 'weight' => '75g', 'price' => 5000, 'stock' => 50, 'image' => $mainImage],
            ['size' => '150 gram', 'weight' => '150g', 'price' => 10000, 'stock' => 40, 'image' => $mainImage],
            ['size' => '250 gram', 'weight' => '250g', 'price' => 18000, 'stock' => 35, 'image' => $mainImage],
            ['size' => '500 gram', 'weight' => '500g', 'price' => 25000, 'stock' => 20, 'image' => $mainImage],
        ];

        $minPrice = min(array_column($sizeVariants, 'price'));

        $insert = $pdo->prepare("INSERT INTO products (id, name, slug, category_id, badge, min_price, description, main_image) 
                                 VALUES (:id, :name, :slug, :cat, :badge, :min_price, :desc, :img)");
        $insert->execute([
            ':id' => $id,
            ':name' => $name,
            ':slug' => $slug,
            ':cat' => $category,
            ':badge' => $badge,
            ':min_price' => $minPrice,
            ':desc' => $desc,
            ':img' => $mainImage
        ]);

        $insertSize = $pdo->prepare("INSERT INTO product_sizes (product_id, size, weight, price, stock, image) VALUES (:pid, :size, :weight, :price, :stock, :img)");
        foreach ($sizeVariants as $v) {
            $insertSize->execute([
                ':pid' => $id,
                ':size' => $v['size'],
                ':weight' => $v['weight'] ?? $v['size'],
                ':price' => (int)$v['price'],
                ':stock' => (int)$v['stock'],
                ':img' => $v['image'] ?? $mainImage
            ]);
        }

        echo json_encode([
            'success' => true,
            'message' => "Camilan \"{$name}\" berhasil ditambahkan!",
            'productId' => $id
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
            echo json_encode(['success' => false, 'message' => 'ID Produk wajib disertakan.']);
            exit;
        }

        $delSizes = $pdo->prepare("DELETE FROM product_sizes WHERE product_id = :id OR product_id IN (SELECT id FROM products WHERE id = :id OR slug = :id)");
        $delSizes->execute([':id' => $id]);

        $del = $pdo->prepare("DELETE FROM products WHERE id = :id OR slug = :id");
        $del->execute([':id' => $id]);

        echo json_encode([
            'success' => true,
            'message' => 'Produk camilan berhasil dihapus secara permanen dari database.'
        ]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metode request tidak didukung.']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Kesalahan server produk: ' . $e->getMessage()
    ]);
}

