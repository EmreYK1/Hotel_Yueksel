<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../models/User.php';
require_once __DIR__ . '/../../utils/Response.php';

// GET /api/auth/me.php  → gibt den eingeloggten User zurück (JWT Pflicht)
$currentUser = requireAuth();

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    Response::serverError("Database connection failed");
}

$user = new User($db);
$userData = $user->getById($currentUser['id']);

if ($userData) {
    Response::success($userData);
} else {
    Response::notFound("User not found");
}
?>
