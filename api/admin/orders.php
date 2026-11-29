<?php
// ===================================================================
// ENDPOINT PENGELOLAAN PESANAN ADMIN SNACK.IN (LENGKAP 5 STATUS & STOK)
// Sesuai Ketentuan Prompt:
// 1. Menunggu Konfirmasi -> Belum potong stok, belum dihitung pendapatan
// 2. Sedang Diproses    -> Otomatis kurangi stok per varian kemasan
// 3. Pesanan Dikirim    -> Pesanan dalam pengantaran, stok tidak dipotong lagi
// 4. Pesanan Selesai    -> Dihitung ke Total Pendapatan & Produk Terjual
// 5. Pesanan Dibatalkan -> Stok dikembalikan jika sebelumnya sudah dipotong
// ===================================================================

require_once __DIR__ . '/../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDbConnection();

/**
 * Normalisasi status pesanan ke dalam 5 status resmi Snack.in
 */
function normalizeOrderStatusPhp($status) {
    if (!$status || !is_string($status)) return 'Menunggu Konfirmasi';
    $clean = trim($status);
    if ($clean === 'Sedang Diproses' || $clean === 'Diproses' || $clean === 'Dikonfirmasi') {
        return 'Sedang Diproses';
    }
    if ($clean === 'Pesanan Dikirim' || $clean === 'Dikirim') {
        return 'Pesanan Dikirim';
    }
    if ($clean === 'Pesanan Selesai' || $clean === 'Selesai') {
        return 'Pesanan Selesai';
    }
    if ($clean === 'Pesanan Dibatalkan' || $clean === 'Dibatalkan') {
        return 'Pesanan Dibatalkan';
    }
    return 'Menunggu Konfirmasi';
}

try {
    // -----------------------------------------------------------------
    // 1. POST: Pembuatan pesanan baru oleh Pelanggan (Public Checkout)
    // -----------------------------------------------------------------
    if ($method === 'POST') {
        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);

        if (!$data || empty($data['items']) || empty($data['customerName'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Data pesanan tidak lengkap.']);
            exit;
        }

        $orderNumber = $data['orderNumber'] ?? ('SNK-' . date('ymd') . '-' . strtoupper(substr(uniqid(), -4)));
        $custName = $data['customerName'];
        $custPhone = $data['customerPhone'] ?? '';
        $custAddress = $data['customerAddress'] ?? '';
        $paymentMethod = $data['paymentMethod'] ?? 'QRIS';
        $notes = $data['notes'] ?? '';
        $subtotal = (int)($data['subtotal'] ?? 0);
        $shipping = (int)($data['shippingCost'] ?? 0);
        $discount = (int)($data['discount'] ?? 0);
        $grandTotal = (int)($data['grandTotal'] ?? ($subtotal + $shipping - $discount));

        // Cek duplikasi pesanan nomor yang sama
        $dupStmt = $pdo->prepare("SELECT id FROM orders WHERE order_number = :ord");
        $dupStmt->execute([':ord' => $orderNumber]);
        if ($dupStmt->fetch()) {
            echo json_encode([
                'success' => true,
                'message' => 'Pesanan sudah ada di sistem.',
                'orderNumber' => $orderNumber
            ]);
            exit;
        }

        $pdo->beginTransaction();

        $stmt = $pdo->prepare("INSERT INTO orders (order_number, customer_name, customer_phone, customer_address, payment_method, notes, subtotal, shipping_cost, discount, grand_total, status, stock_deducted, stock_restored) 
                               VALUES (:ord, :name, :phone, :addr, :pay, :notes, :sub, :ship, :disc, :total, 'Menunggu Konfirmasi', 0, 0)");
        $stmt->execute([
            ':ord' => $orderNumber,
            ':name' => $custName,
            ':phone' => $custPhone,
            ':addr' => $custAddress,
            ':pay' => $paymentMethod,
            ':notes' => $notes,
            ':sub' => $subtotal,
            ':ship' => $shipping,
            ':disc' => $discount,
            ':total' => $grandTotal
        ]);
        $orderId = $pdo->lastInsertId();

        $itemStmt = $pdo->prepare("INSERT INTO order_items (order_id, product_id, product_name, size, variant, quantity, price, total, image) 
                                  VALUES (:oid, :pid, :pname, :size, :var, :qty, :price, :tot, :img)");
        foreach ($data['items'] as $item) {
            $itemStmt->execute([
                ':oid' => $orderId,
                ':pid' => $item['productId'] ?? null,
                ':pname' => $item['name'] ?? 'Camilan Snack.in',
                ':size' => $item['size'] ?? '75 gram',
                ':var' => $item['variant'] ?? 'Original',
                ':qty' => (int)($item['quantity'] ?? 1),
                ':price' => (int)($item['price'] ?? 5000),
                ':tot' => (int)($item['price'] ?? 5000) * (int)($item['quantity'] ?? 1),
                ':img' => $item['image'] ?? null
            ]);
        }

        $pdo->commit();

        echo json_encode([
            'success' => true,
            'message' => 'Pesanan berhasil dibuat dengan status Menunggu Konfirmasi.',
            'orderNumber' => $orderNumber
        ]);
        exit;
    }

    // -----------------------------------------------------------------
    // 2. GET, PUT, DELETE: Wajib Autentikasi Admin
    // -----------------------------------------------------------------
    require_once __DIR__ . '/../middleware/auth.php';
    $admin = requireAdminAuth();

    if ($method === 'GET') {
        // Ambil semua pesanan dari database
        $ordersStmt = $pdo->query("SELECT * FROM orders ORDER BY created_at DESC");
        $orders = $ordersStmt->fetchAll();

        $itemsStmt = $pdo->prepare("SELECT * FROM order_items WHERE order_id = :oid");

        $result = [];
        foreach ($orders as $ord) {
            $itemsStmt->execute([':oid' => $ord['id']]);
            $items = $itemsStmt->fetchAll();

            $result[] = [
                'id' => $ord['id'],
                'orderNumber' => $ord['order_number'],
                'customerName' => $ord['customer_name'],
                'customerPhone' => $ord['customer_phone'],
                'customerAddress' => $ord['customer_address'],
                'paymentMethod' => $ord['payment_method'],
                'notes' => $ord['notes'],
                'subtotal' => (int)$ord['subtotal'],
                'shippingCost' => (int)$ord['shipping_cost'],
                'discount' => (int)$ord['discount'],
                'grandTotal' => (int)$ord['grand_total'],
                'status' => normalizeOrderStatusPhp($ord['status']),
                'stockDeducted' => (bool)($ord['stock_deducted'] ?? 0),
                'stockRestored' => (bool)($ord['stock_restored'] ?? 0),
                'stockDeductedAt' => $ord['stock_deducted_at'] ?? null,
                'stockRestoredAt' => $ord['stock_restored_at'] ?? null,
                'createdAt' => $ord['created_at'],
                'confirmedAt' => $ord['confirmed_at'],
                'items' => array_map(function($i) {
                    return [
                        'id' => $i['id'],
                        'productId' => $i['product_id'],
                        'name' => $i['product_name'],
                        'size' => $i['size'],
                        'variant' => $i['variant'],
                        'quantity' => (int)$i['quantity'],
                        'price' => (int)$i['price'],
                        'total' => (int)$i['total'],
                        'image' => $i['image'] ?? null
                    ];
                }, $items)
            ];
        }

        echo json_encode([
            'success' => true,
            'data' => $result
        ]);
        exit;
    }

    if ($method === 'PUT') {
        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);

        if (!$data || empty($data['orderNumber'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Nomor pesanan wajib diisi.']);
            exit;
        }

        $orderNumber = $data['orderNumber'];
        $action = $data['action'] ?? 'update_status';
        
        // Tentukan target status
        if ($action === 'confirm') {
            $targetStatus = 'Sedang Diproses';
        } elseif ($action === 'cancel') {
            $targetStatus = 'Pesanan Dibatalkan';
        } else {
            $targetStatus = normalizeOrderStatusPhp($data['status'] ?? 'Menunggu Konfirmasi');
        }

        // Cari pesanan
        $stmt = $pdo->prepare("SELECT * FROM orders WHERE order_number = :ord");
        $stmt->execute([':ord' => $orderNumber]);
        $order = $stmt->fetch();

        if (!$order) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => "Pesanan {$orderNumber} tidak ditemukan."]);
            exit;
        }

        $currentStatus = normalizeOrderStatusPhp($order['status']);
        $now = date('Y-m-d H:i:s');
        $stockDeducted = (int)($order['stock_deducted'] ?? 0);
        $stockRestored = (int)($order['stock_restored'] ?? 0);

        // Ambil item pesanan
        $itemsStmt = $pdo->prepare("SELECT * FROM order_items WHERE order_id = :oid");
        $itemsStmt->execute([':oid' => $order['id']]);
        $orderItems = $itemsStmt->fetchAll();

        $pdo->beginTransaction();

        try {
            // =============================================================
            // A. PENGURANGAN STOK OTOMATIS (KETENTUAN 2)
            // Terjadi saat berpindah ke "Sedang Diproses" (atau "Pesanan Dikirim" / "Pesanan Selesai" jika belum dikurangi)
            // =============================================================
            $needsStockDeduct = ($targetStatus === 'Sedang Diproses' || $targetStatus === 'Pesanan Dikirim' || $targetStatus === 'Pesanan Selesai') && ($stockDeducted === 0);

            if ($needsStockDeduct) {
                // 1. Verifikasi ketersediaan stok terlebih dahulu (Ketentuan 2 Keamanan Stok)
                foreach ($orderItems as $item) {
                    $qtyNeeded = (int)$item['quantity'];
                    $checkStock = $pdo->prepare("SELECT s.id, s.stock, s.size, p.name 
                                                 FROM product_sizes s
                                                 JOIN products p ON s.product_id = p.id
                                                 WHERE (s.product_id = :pid OR p.name = :pname)
                                                 AND s.size = :size
                                                 LIMIT 1");
                    $checkStock->execute([
                        ':pid' => $item['product_id'],
                        ':pname' => $item['product_name'],
                        ':size' => $item['size']
                    ]);
                    $sizeRow = $checkStock->fetch();

                    if ($sizeRow) {
                        $currentStock = (int)$sizeRow['stock'];
                        if ($currentStock < $qtyNeeded) {
                            $pdo->rollBack();
                            http_response_code(400);
                            echo json_encode([
                                'success' => false,
                                'reason' => 'insufficient_stock',
                                'message' => "Stok {$item['product_name']} ({$item['size']}) tidak mencukupi. Tersedia: {$currentStock} bungkus, Dibutuhkan: {$qtyNeeded} bungkus."
                            ]);
                            exit;
                        }
                    }
                }

                // 2. Eksekusi pemotongan stok & catat log stok_history
                $updateStockStmt = $pdo->prepare("UPDATE product_sizes 
                                                  SET stock = CASE WHEN (stock - :qty) < 0 THEN 0 ELSE (stock - :qty) END 
                                                  WHERE (product_id = :pid OR product_id IN (SELECT id FROM products WHERE name = :pname)) 
                                                  AND size = :size");

                $logStockStmt = $pdo->prepare("INSERT INTO stock_history (order_number, product_name, size, variant, type, quantity, stock_before, stock_after, description) 
                                              VALUES (:ord, :pname, :size, :var, 'KELUAR', :qty, :before, :after, :desc)");

                foreach ($orderItems as $item) {
                    $qtyDeduct = (int)$item['quantity'];
                    
                    // Ambil stok sebelum
                    $getStock = $pdo->prepare("SELECT stock FROM product_sizes 
                                               WHERE (product_id = :pid OR product_id IN (SELECT id FROM products WHERE name = :pname)) 
                                               AND size = :size LIMIT 1");
                    $getStock->execute([':pid' => $item['product_id'], ':pname' => $item['product_name'], ':size' => $item['size']]);
                    $before = (int)($getStock->fetchColumn() ?: 0);
                    $after = max(0, $before - $qtyDeduct);

                    $updateStockStmt->execute([
                        ':qty' => $qtyDeduct,
                        ':pid' => $item['product_id'],
                        ':pname' => $item['product_name'],
                        ':size' => $item['size']
                    ]);

                    $logStockStmt->execute([
                        ':ord' => $orderNumber,
                        ':pname' => $item['product_name'],
                        ':size' => $item['size'],
                        ':var' => $item['variant'] ?? 'Original',
                        ':qty' => $qtyDeduct,
                        ':before' => $before,
                        ':after' => $after,
                        ':desc' => "Pengurangan stok otomatis pesanan #{$orderNumber} ({$targetStatus})"
                    ]);
                }

                $stockDeducted = 1;
                $stockDeductedAt = $now;
            } else {
                $stockDeductedAt = $order['stock_deducted_at'];
            }

            // =============================================================
            // B. PENGEMBALIAN STOK OTOMATIS (KETENTUAN 2)
            // Terjadi saat berpindah ke "Pesanan Dibatalkan" HANYA jika stok sebelumnya sudah dikurangi
            // dan belum pernah dikembalikan (Mencegah pengembalian berulang)
            // =============================================================
            $needsStockRestore = ($targetStatus === 'Pesanan Dibatalkan') && ($stockDeducted === 1) && ($stockRestored === 0);

            if ($needsStockRestore) {
                $restoreStockStmt = $pdo->prepare("UPDATE product_sizes 
                                                   SET stock = stock + :qty 
                                                   WHERE (product_id = :pid OR product_id IN (SELECT id FROM products WHERE name = :pname)) 
                                                   AND size = :size");

                $logStockStmt = $pdo->prepare("INSERT INTO stock_history (order_number, product_name, size, variant, type, quantity, stock_before, stock_after, description) 
                                              VALUES (:ord, :pname, :size, :var, 'PENGEMBALIAN', :qty, :before, :after, :desc)");

                foreach ($orderItems as $item) {
                    $qtyRestore = (int)$item['quantity'];

                    $getStock = $pdo->prepare("SELECT stock FROM product_sizes 
                                               WHERE (product_id = :pid OR product_id IN (SELECT id FROM products WHERE name = :pname)) 
                                               AND size = :size LIMIT 1");
                    $getStock->execute([':pid' => $item['product_id'], ':pname' => $item['product_name'], ':size' => $item['size']]);
                    $before = (int)($getStock->fetchColumn() ?: 0);
                    $after = $before + $qtyRestore;

                    $restoreStockStmt->execute([
                        ':qty' => $qtyRestore,
                        ':pid' => $item['product_id'],
                        ':pname' => $item['product_name'],
                        ':size' => $item['size']
                    ]);

                    $logStockStmt->execute([
                        ':ord' => $orderNumber,
                        ':pname' => $item['product_name'],
                        ':size' => $item['size'],
                        ':var' => $item['variant'] ?? 'Original',
                        ':qty' => $qtyRestore,
                        ':before' => $before,
                        ':after' => $after,
                        ':desc' => "Pengembalian stok otomatis pesanan #{$orderNumber} dibatalkan"
                    ]);
                }

                $stockRestored = 1;
                $stockDeducted = 0; // Reset flag potong
                $stockRestoredAt = $now;
            } else {
                $stockRestoredAt = $order['stock_restored_at'];
            }

            // =============================================================
            // C. SIMPAN PERUBAHAN STATUS PESANAN KE DATABASE
            // =============================================================
            $confirmedAt = ($targetStatus === 'Sedang Diproses' || $targetStatus === 'Pesanan Dikirim' || $targetStatus === 'Pesanan Selesai')
                ? ($order['confirmed_at'] ?: $now)
                : $order['confirmed_at'];

            $updOrder = $pdo->prepare("UPDATE orders 
                                       SET status = :status, 
                                           stock_deducted = :s_deduct, 
                                           stock_restored = :s_restore, 
                                           stock_deducted_at = :s_deduct_at, 
                                           stock_restored_at = :s_restore_at, 
                                           confirmed_at = :conf_at 
                                       WHERE id = :id");
            $updOrder->execute([
                ':status' => $targetStatus,
                ':s_deduct' => $stockDeducted,
                ':s_restore' => $stockRestored,
                ':s_deduct_at' => $stockDeductedAt,
                ':s_restore_at' => $stockRestoredAt,
                ':conf_at' => $confirmedAt,
                ':id' => $order['id']
            ]);

            $pdo->commit();

            echo json_encode([
                'success' => true,
                'message' => "Status pesanan {$orderNumber} berhasil diperbarui menjadi \"{$targetStatus}\".",
                'orderNumber' => $orderNumber,
                'status' => $targetStatus,
                'stockDeducted' => (bool)$stockDeducted,
                'stockRestored' => (bool)$stockRestored,
                'confirmedAt' => $confirmedAt
            ]);
            exit;
        } catch (Exception $txEx) {
            $pdo->rollBack();
            throw $txEx;
        }
    }

    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metode request tidak didukung.']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Kesalahan server pesanan: ' . $e->getMessage()
    ]);
}
