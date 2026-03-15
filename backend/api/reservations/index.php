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

$reservation = new Reservation($db);
$room = new Room($db);

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // Admin: alle Reservierungen, User: nur eigene
        if ($currentUser['role'] === 'admin') {
            $reservations = $reservation->getAll();
        } else {
            $reservations = $reservation->getByUserId($currentUser['id']);
        }
        Response::success($reservations);
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        if ($data === null && json_last_error() !== JSON_ERROR_NONE) {
            Response::error("Invalid JSON body");
        }

        if (empty($data->check_in_date) || empty($data->check_out_date) || empty($data->room_id)) {
            Response::error("Check-in date, check-out date, and room_id are required");
        }

        $roomId = filter_var($data->room_id, FILTER_VALIDATE_INT);
        if (!$roomId) {
            Response::error("room_id must be an integer");
        }
        if (!$room->getById($roomId)) {
            Response::error("room_id does not exist");
        }

        $checkInObj = DateTime::createFromFormat('Y-m-d', $data->check_in_date);
        $checkOutObj = DateTime::createFromFormat('Y-m-d', $data->check_out_date);
        if (!$checkInObj || !$checkOutObj || $checkInObj->format('Y-m-d') !== $data->check_in_date || $checkOutObj->format('Y-m-d') !== $data->check_out_date) {
            Response::error("Invalid date format (expected YYYY-MM-DD)");
        }

        if (strtotime($data->check_out_date) <= strtotime($data->check_in_date)) {
            Response::error("Check-out date must be after check-in date");
        }

        if (strtotime($data->check_in_date) < strtotime(date('Y-m-d'))) {
            Response::error("Check-in date cannot be in the past");
        }

        $reservation->user_id = $currentUser['id'];
        $reservation->check_in_date = $data->check_in_date;
        $reservation->check_out_date = $data->check_out_date;
        $reservation->room_id = $roomId;
        $reservation->breakfast = $data->breakfast ?? 0;
        $reservation->parking = $data->parking ?? 0;
        $reservation->pets = $data->pets ?? 0;
        $reservation->status = 'neu';

        if (!$reservation->isRoomAvailable($roomId, $reservation->check_in_date, $reservation->check_out_date)) {
            Response::error("Room is not available for the selected dates");
        }

        if ($reservation->create()) {
            Response::success([
                'id' => $reservation->id,
                'message' => 'Reservation created successfully'
            ], "Reservation created successfully", 201);
        } else {
            Response::serverError("Unable to create reservation");
        }
        break;

    default:
        Response::error("Method not allowed", 405);
}
?>
