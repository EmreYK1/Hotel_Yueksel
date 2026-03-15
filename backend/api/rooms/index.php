<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../models/Room.php';
require_once __DIR__ . '/../../utils/Response.php';

// GET /api/rooms/index.php?check_in=YYYY-MM-DD&check_out=YYYY-MM-DD  → verfügbare Zimmer
$database = new Database();
$db = $database->getConnection();

if (!$db) {
    Response::serverError("Database connection failed");
}

$room = new Room($db);

// Check for available rooms query
$check_in = $_GET['check_in'] ?? null;
$check_out = $_GET['check_out'] ?? null;

if ($check_in && $check_out) {
    $rooms = $room->getAvailable($check_in, $check_out);
    Response::success($rooms);
} else {
    $rooms = $room->getAll();
    Response::success($rooms);
}
?>
