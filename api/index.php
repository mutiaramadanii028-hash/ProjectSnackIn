<?php
// ===================================================================
// SNACK.IN API HEALTH CHECK & SITEMAP
// ===================================================================

require_once __DIR__ . '/config/db.php';

$pdo = getDbConnection();
$dbStatus = $pdo ? 'connected' : 'disconnected';

echo json_encode([
    'status' => 'online',
    'service' => 'Snack.in E-Commerce Backend API',
    'brand' => 'Snack.in',
    'database' => $dbStatus,
    'endpoints' => [
        'POST /auth/login.php' => 'Admin login with BCRYPT password_hash verification',
        'POST /auth/logout.php' => 'Admin logout & session destruction',
        'GET  /auth/check_session.php' => 'Verify admin session state',
        'GET|POST|PUT|DELETE /admin/products.php' => 'Manage products, photos, sizes, prices & stocks (Admin only)',
        'GET|POST|PUT|DELETE /admin/categories.php' => 'Manage snack categories (Admin only for write)',
        'GET|PUT|POST /admin/orders.php' => 'View customer orders, confirm (auto deduct stock), or cancel orders',
        'GET|PUT /admin/store_info.php' => 'Manage store profile and contact information',
        'POST /admin/upload_image.php' => 'Upload product photos (Admin only)'
    ]
], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);

