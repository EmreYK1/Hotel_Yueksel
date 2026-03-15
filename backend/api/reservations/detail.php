<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../models/Reservation.php';
require_once __DIR__ . '/../../models/Room.php';
require_once __DIR__ . '/../../utils/Response.php';

$currentUser = requireAuth();

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    Response::serverError("Database connection failed");
}

$id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);
if (!$id) {
    Response::error("Reservation ID is required");
}

$reservation = new Reservation($db);
$room = new Room($db);
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $reservationData = $reservation->getById($id);
        
        if (!$reservationData) {
            Response::notFound("Reservation not found");
        }

        // User darf nur eigene Reservierungen sehen
        if ($currentUser['role'] !== 'admin' && $reservationData['user_id'] != $currentUser['id']) {
            Response::forbidden("Access denied");
        }

        Response::success($reservationData);
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        if ($data === null && json_last_error() !== JSON_ERROR_NONE) {
            Response::error("Invalid JSON body");
        }

        $reservationData = $reservation->getById($id);
        
        if (!$reservationData) {
            Response::notFound("Reservation not found");
        }

        // Nur Admin darf Reservierungen bearbeiten
        if ($currentUser['role'] !== 'admin') {
            Response::forbidden("Only admin can update reservations");
        }

        $nextCheckIn = $data->check_in_date ?? $reservationData['check_in_date'];
        $nextCheckOut = $data->check_out_date ?? $reservationData['check_out_date'];
        $nextRoomIdRaw = $data->room_id ?? $reservationData['room_id'];
        $nextRoomId = filter_var($nextRoomIdRaw, FILTER_VALIDATE_INT);

        if (!$nextRoomId) {
            Response::error("room_id must be an integer");
        }
        if (!$room->getById($nextRoomId)) {
            Response::error("room_id does not exist");
        }

        $checkInObj = DateTime::createFromFormat('Y-m-d', $nextCheckIn);
        $checkOutObj = DateTime::createFromFormat('Y-m-d', $nextCheckOut);
        if (!$checkInObj || !$checkOutObj || $checkInObj->format('Y-m-d') !== $nextCheckIn || $checkOutObj->format('Y-m-d') !== $nextCheckOut) {
            Response::error("Invalid date format (expected YYYY-MM-DD)");
        }

        if (strtotime($nextCheckOut) <= strtotime($nextCheckIn)) {
            Response::error("Check-out date must be after check-in date");
        }

        if (strtotime($nextCheckIn) < strtotime(date('Y-m-d'))) {
            Response::error("Check-in date cannot be in the past");
        }

        $allowedStatuses = ['neu', 'bestätigt', 'storniert'];
        $nextStatus = $data->status ?? $reservationData['status'];
        if (!in_array($nextStatus, $allowedStatuses, true)) {
            Response::error("Invalid reservation status");
        }

        if (!$reservation->isRoomAvailable($nextRoomId, $nextCheckIn, $nextCheckOut, $id)) {
            Response::error("Room is not available for the selected dates");
        }

        $reservation->id = $id;
        $reservation->check_in_date = $nextCheckIn;
        $reservation->check_out_date = $nextCheckOut;
        $reservation->room_id = $nextRoomId;
        $reservation->breakfast = $data->breakfast ?? $reservationData['breakfast'];
        $reservation->parking = $data->parking ?? $reservationData['parking'];
        $reservation->pets = $data->pets ?? $reservationData['pets'];
        $reservation->status = $nextStatus;

        if ($reservation->update()) {
            Response::success(null, "Reservation updated successfully");
        } else {
            Response::serverError("Unable to update reservation");
        }
        break;

    case 'DELETE':
        // Nur Admin darf Reservierungen löschen
        if ($currentUser['role'] !== 'admin') {
            Response::forbidden("Only admin can delete reservations");
        }

        if ($reservation->delete($id)) {
            Response::success(null, "Reservation deleted successfully");
        } else {
            Response::serverError("Unable to delete reservation");
        }
        break;

    default:
        Response::error("Method not allowed", 405);
}
?>
