<?php
// ===================================================================
// ENDPOINT INFORMASI TOKO ADMIN SNACK.IN
// Mengelola data profil toko: nama toko, kontak WhatsApp, jam buka, alamat, email
// ===================================================================

require_once __DIR__ . '/../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDbConnection();

try {
    if ($method === 'GET') {
        $stmt = $pdo->query("SELECT * FROM store_info LIMIT 1");
        $info = $stmt->fetch();

        if (!$info) {
            $info = [
                'store_name' => 'Snack.in',
                'tagline' => 'Camilan Enak, Gak Perlu Banyak.',
                'hero_title' => 'Lagi Ngemil? Snack.in Aja!',
                'hero_subtitle' => 'Spesialis camilan kiloan renyah, gurih, dan pedas nagih khas nusantara.',
                'phone' => '6285840043843',
                'phone_formatted' => '0858-4004-3843',
                'email' => 'halo@snack.in',
                'address' => 'Sentra Kuliner Camilan Nusantara, Bandung, Jawa Barat',
                'working_hours' => 'Buka Setiap Hari: 08.00 - 21.00 WIB'
            ];
        }

        echo json_encode([
            'success' => true,
            'data' => [
                'name' => $info['store_name'],
                'tagline' => $info['tagline'],
                'heroTitle' => $info['hero_title'],
                'heroSubtitle' => $info['hero_subtitle'],
                'phone' => $info['phone'],
                'phoneFormatted' => $info['phone_formatted'],
                'email' => $info['email'],
                'address' => $info['address'],
                'workingHours' => $info['working_hours']
            ]
        ]);
        exit;
    }

    // Pembaruan Informasi Toko Wajib Autentikasi Admin
    require_once __DIR__ . '/../middleware/auth.php';
    $admin = requireAdminAuth();

    if ($method === 'PUT' || $method === 'POST') {
        $raw = file_get_contents('php://input');
        $data = json_decode($raw, true);

        if (!$data) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Data informasi toko tidak valid.']);
            exit;
        }

        $storeName = $data['name'] ?? 'Snack.in';
        $tagline = $data['tagline'] ?? 'Camilan Enak, Gak Perlu Banyak.';
        $heroTitle = $data['heroTitle'] ?? 'Lagi Ngemil? Snack.in Aja!';
        $heroSubtitle = $data['heroSubtitle'] ?? '';
        $phone = $data['phone'] ?? '6285840043843';
        $phoneFormatted = $data['phoneFormatted'] ?? '0858-4004-3843';
        $email = $data['email'] ?? 'halo@snack.in';
        $address = $data['address'] ?? 'Sentra Kuliner Camilan Nusantara, Bandung, Jawa Barat';
        $workingHours = $data['workingHours'] ?? 'Buka Setiap Hari: 08.00 - 21.00 WIB';

        // Periksa apakah sudah ada baris di store_info
        $count = $pdo->query("SELECT COUNT(*) FROM store_info")->fetchColumn();
        if ($count == 0) {
            $stmt = $pdo->prepare("INSERT INTO store_info (store_name, tagline, hero_title, hero_subtitle, phone, phone_formatted, email, address, working_hours) 
                                   VALUES (:name, :tag, :htitle, :hsub, :phone, :pform, :email, :addr, :whours)");
        } else {
            $stmt = $pdo->prepare("UPDATE store_info SET 
                                   store_name = :name, 
                                   tagline = :tag, 
                                   hero_title = :htitle, 
                                   hero_subtitle = :hsub, 
                                   phone = :phone, 
                                   phone_formatted = :pform, 
                                   email = :email, 
                                   address = :addr, 
                                   working_hours = :whours 
                                   WHERE id = 1 OR id = (SELECT MIN(id) FROM store_info)");
        }

        $stmt->execute([
            ':name' => $storeName,
            ':tag' => $tagline,
            ':htitle' => $heroTitle,
            ':hsub' => $heroSubtitle,
            ':phone' => $phone,
            ':pform' => $phoneFormatted,
            ':email' => $email,
            ':addr' => $address,
            ':whours' => $workingHours
        ]);

        echo json_encode([
            'success' => true,
            'message' => 'Informasi toko Snack.in berhasil diperbarui oleh Admin!'
        ]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Metode request tidak didukung.']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Kesalahan server informasi toko: ' . $e->getMessage()
    ]);
}

