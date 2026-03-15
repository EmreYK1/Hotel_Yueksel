<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../models/User.php';
require_once __DIR__ . '/../../utils/Response.php';

$currentUser = requireAdmin(); // Nur Admin
// Admin-Endpoint: gibt alle User zurück (ohne Passwörter natürlich).

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    Response::serverError("Database connection failed");
}

$user = new User($db);
$users = $user->getAll();

Response::success($users);
?>
